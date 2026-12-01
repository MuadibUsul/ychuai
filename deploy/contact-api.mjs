#!/usr/bin/env node
/**
 * 官网联系表单服务端中转（仅服务端运行）。
 * 从环境变量读取企业微信 / 飞书群机器人 Webhook，转发表单内容。
 * 切勿把 Webhook URL 写进前端、本文件或 git。
 *
 * 启动示例：
 *   CONTACT_WEBHOOK_URL='https://...' CONTACT_WEBHOOK_TYPE=wecom node deploy/contact-api.mjs
 *
 * 环境变量：
 *   CONTACT_WEBHOOK_URL   必填，否则 POST /api/contact 返回 503（通道未接通）
 *   CONTACT_WEBHOOK_TYPE  wecom | feishu；缺省时按 URL 猜测，猜不到则按 wecom
 *   CONTACT_API_PORT      默认 8787
 *   CONTACT_API_HOST      默认 127.0.0.1（仅本机，由 Nginx 反代）
 */

import http from 'node:http';

const PORT = Number(process.env.CONTACT_API_PORT || 8787);
const HOST = process.env.CONTACT_API_HOST || '127.0.0.1';
const WEBHOOK_URL = process.env.CONTACT_WEBHOOK_URL || '';
const WEBHOOK_TYPE = (process.env.CONTACT_WEBHOOK_TYPE || inferType(WEBHOOK_URL)).toLowerCase();

function inferType(url) {
  if (!url) return 'wecom';
  if (/feishu|larksuite|\.lark\./i.test(url)) return 'feishu';
  return 'wecom';
}

function json(res, status, body) {
  const data = JSON.stringify(body);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(data),
  });
  res.end(data);
}

function readBody(req, limit = 32 * 1024) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on('data', (c) => {
      size += c.length;
      if (size > limit) {
        reject(Object.assign(new Error('payload_too_large'), { code: 'payload_too_large' }));
        req.destroy();
        return;
      }
      chunks.push(c);
    });
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

async function forwardWebhook(payload) {
  const text = [
    '【衍川科技官网咨询】',
    `称呼：${payload.name}`,
    `联系方式：${payload.contact}`,
    `项目简述：${payload.message}`,
  ].join('\n');

  const body = WEBHOOK_TYPE === 'feishu'
    ? { msg_type: 'text', content: { text } }
    : { msgtype: 'text', text: { content: text } };

  const res = await fetch(WEBHOOK_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    throw new Error(`webhook_http_${res.status}`);
  }
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);

  if (req.method === 'OPTIONS' && url.pathname === '/api/contact') {
    res.writeHead(204);
    res.end();
    return;
  }

  if (req.method === 'GET' && (url.pathname === '/healthz' || url.pathname === '/api/contact')) {
    json(res, 200, { ok: true, channel: Boolean(WEBHOOK_URL) });
    return;
  }

  if (req.method !== 'POST' || url.pathname !== '/api/contact') {
    json(res, 404, { error: 'not_found', message: '接口不存在。' });
    return;
  }

  if (!WEBHOOK_URL) {
    json(res, 503, {
      error: 'channel_unavailable',
      message: '表单通道尚未接通，请稍后再试。',
    });
    return;
  }

  let payload;
  try {
    payload = JSON.parse(await readBody(req));
  } catch (err) {
    if (err && err.code === 'payload_too_large') {
      json(res, 413, { error: 'payload_too_large', message: '提交内容过大。' });
      return;
    }
    json(res, 400, { error: 'invalid_json', message: '提交内容格式不正确。' });
    return;
  }

  const name = String(payload?.name || '').trim();
  const contact = String(payload?.contact || '').trim();
  const message = String(payload?.message || '').trim();
  if (!name || !contact || !message) {
    json(res, 400, {
      error: 'validation_error',
      message: '请完整填写称呼、联系方式与项目简述。',
    });
    return;
  }

  try {
    await forwardWebhook({ name, contact, message });
    json(res, 200, { ok: true, message: '已提交，我们将尽快与您联系。' });
  } catch {
    json(res, 502, { error: 'upstream_error', message: '通道转发失败，请稍后再试。' });
  }
});

server.listen(PORT, HOST, () => {
  console.log(`contact-api listening on http://${HOST}:${PORT}`);
  if (!WEBHOOK_URL) {
    console.log('CONTACT_WEBHOOK_URL is not set; POST /api/contact will return 503');
  }
});
