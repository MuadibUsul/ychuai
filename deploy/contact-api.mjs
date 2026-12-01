#!/usr/bin/env node
/**
 * 广州衍川科技有限公司 · 官网需求表单服务端中转（企业微信群机器人归集）
 *
 * 核心特性：
 * - 零外部依赖（Node.js 18+ 原生 ESM）
 * - 自动读取项目根目录 .env（不覆盖已有系统环境变量）
 * - 企业微信群机器人 Markdown 富文本卡片推送 + 可选 @全员 / @指定手机号提醒
 * - 严格校验企业微信返回体 errcode === 0（修复仅校验 HTTP 200 导致的静默失败 BUG）
 * - 内置 IP 滑动窗口限流 + 蜜罐字段反垃圾 + 本地 JSONL 线索兜底落盘（防丢单）
 * - 支持 CONTACT_DRY_RUN=true 本地联调演练
 *
 * 启动示例：
 *   CONTACT_WEBHOOK_URL='https://qyapi.weixin.qq.com/cgi-bin/webhook/send?key=xxx' node deploy/contact-api.mjs
 */

import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');

function loadDotEnv(envPath) {
  if (!fs.existsSync(envPath)) return;
  try {
    const raw = fs.readFileSync(envPath, 'utf8');
    for (const line of raw.split(/\r?\n/)) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;
      const eq = trimmed.indexOf('=');
      if (eq <= 0) continue;
      const key = trimmed.slice(0, eq).trim();
      let val = trimmed.slice(eq + 1).trim();
      if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
        val = val.slice(1, -1);
      }
      if (!(key in process.env)) {
        process.env[key] = val;
      }
    }
  } catch {
    // 忽略 .env 读取异常，继续使用系统环境变量
  }
}

loadDotEnv(path.join(ROOT_DIR, '.env'));

const PORT = Number(process.env.CONTACT_API_PORT || 8787);
const HOST = process.env.CONTACT_API_HOST || '127.0.0.1';
const WEBHOOK_URL = (process.env.CONTACT_WEBHOOK_URL || '').trim();
const WEBHOOK_TYPE = (process.env.CONTACT_WEBHOOK_TYPE || inferType(WEBHOOK_URL)).toLowerCase();
const MENTION_ALL = /^(1|true|yes)$/i.test(process.env.CONTACT_MENTION_ALL || '');
const MENTION_MOBILES = (process.env.CONTACT_MENTION_MOBILES || '')
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean);
const DRY_RUN = /^(1|true|yes)$/i.test(process.env.CONTACT_DRY_RUN || '');
const LOG_FILE = (process.env.CONTACT_LOG_FILE || path.join(ROOT_DIR, 'data', 'leads.jsonl')).trim();
const ALLOWED_ORIGIN = (process.env.CONTACT_ALLOWED_ORIGIN || '*').trim();

// 简单内存滑动窗口限流：同 IP 10 分钟内最多 5 次提交
const RATE_WINDOW_MS = 10 * 60 * 1000;
const RATE_MAX_REQUESTS = 5;
const rateBuckets = new Map();

function inferType(url) {
  if (!url) return 'wecom';
  if (/feishu|larksuite|\.lark\./i.test(url)) return 'feishu';
  return 'wecom';
}

function getBeijingTime() {
  try {
    return new Intl.DateTimeFormat('zh-CN', {
      timeZone: 'Asia/Shanghai',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    }).format(new Date());
  } catch {
    return new Date().toISOString();
  }
}

function generateLeadId() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  const rand = crypto.randomBytes(2).toString('hex').toUpperCase();
  return `YC-${y}${m}${d}-${rand}`;
}

function getClientIp(req) {
  const xff = req.headers['x-forwarded-for'];
  if (typeof xff === 'string' && xff.trim()) {
    return xff.split(',')[0].trim();
  }
  const realIp = req.headers['x-real-ip'];
  if (typeof realIp === 'string' && realIp.trim()) {
    return realIp.trim();
  }
  return req.socket?.remoteAddress || 'unknown';
}

function checkRateLimit(ip) {
  const now = Date.now();
  const list = (rateBuckets.get(ip) || []).filter((ts) => now - ts < RATE_WINDOW_MS);
  if (list.length >= RATE_MAX_REQUESTS) {
    rateBuckets.set(ip, list);
    return false;
  }
  list.push(now);
  rateBuckets.set(ip, list);
  // 定期清理过期桶
  if (rateBuckets.size > 500) {
    for (const [k, v] of rateBuckets.entries()) {
      const active = v.filter((ts) => now - ts < RATE_WINDOW_MS);
      if (active.length === 0) rateBuckets.delete(k);
      else rateBuckets.set(k, active);
    }
  }
  return true;
}

function escapeMd(str) {
  return String(str || '')
    .replace(/\r\n/g, '\n')
    .replace(/[<>]/g, (ch) => (ch === '<' ? '＜' : '＞'))
    .trim();
}

function persistLeadLocally(record) {
  if (!LOG_FILE) return;
  try {
    fs.mkdirSync(path.dirname(LOG_FILE), { recursive: true });
    fs.appendFileSync(LOG_FILE, `${JSON.stringify(record)}\n`, 'utf8');
  } catch (err) {
    console.error('[contact-api] local log write failed:', err?.message || err);
  }
}

function corsHeaders() {
  return {
    'Access-Control-Allow-Origin': ALLOWED_ORIGIN,
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  };
}

function json(res, status, body) {
  const data = JSON.stringify(body);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(data),
    ...corsHeaders(),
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

async function postJson(url, body) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: controller.signal,
    });
    const text = await res.text();
    let parsed = null;
    try {
      parsed = JSON.parse(text);
    } catch {
      parsed = null;
    }
    if (!res.ok) {
      throw new Error(`webhook_http_${res.status}: ${text.slice(0, 200)}`);
    }
    // 企业微信即使失败也会返回 HTTP 200，必须校验 errcode === 0
    if (parsed && typeof parsed.errcode === 'number' && parsed.errcode !== 0) {
      throw new Error(`wecom_err_${parsed.errcode}: ${parsed.errmsg || 'unknown'}`);
    }
    if (parsed && typeof parsed.code === 'number' && parsed.code !== 0) {
      throw new Error(`feishu_err_${parsed.code}: ${parsed.msg || 'unknown'}`);
    }
    return parsed;
  } finally {
    clearTimeout(timeout);
  }
}

async function forwardWebhook(record) {
  const lines = [
    `## 衍川科技官网 · 新项目需求意向`,
    `> 咨询单号：<font color="info">${record.leadId}</font>`,
    `> 提交时间：<font color="comment">${record.submittedAt} (CST)</font>`,
    ``,
    `**客户称呼**：${escapeMd(record.name)}`,
    `**联系方式**：<font color="warning">${escapeMd(record.contact)}</font>`,
    `**需求方向**：${escapeMd(record.category || '未指定')}`,
    `**预算参考**：${escapeMd(record.budget || '待沟通评估')}`,
    ``,
    `**项目简述**：`,
    `> ${escapeMd(record.message).replace(/\n/g, '\n> ')}`,
    ``,
    `<font color="comment">来源：${escapeMd(record.source || 'ychuai.cn')} · IP：${escapeMd(record.ip)}</font>`,
  ];
  const markdownContent = lines.join('\n');

  if (DRY_RUN) {
    console.log('\n[contact-api] DRY_RUN 模拟推送企业微信内容：\n' + markdownContent + '\n');
    return;
  }

  if (WEBHOOK_TYPE === 'feishu') {
    const plain = [
      `【衍川科技官网咨询 · ${record.leadId}】`,
      `时间：${record.submittedAt} (CST)`,
      `称呼：${record.name}`,
      `联系方式：${record.contact}`,
      `需求方向：${record.category || '未指定'}`,
      `预算参考：${record.budget || '待沟通评估'}`,
      `项目简述：${record.message}`,
    ].join('\n');
    await postJson(WEBHOOK_URL, { msg_type: 'text', content: { text: plain } });
    return;
  }

  // 1. 推送企业微信 Markdown 富文本卡片
  await postJson(WEBHOOK_URL, {
    msgtype: 'markdown',
    markdown: { content: markdownContent },
  });

  // 2. 如配置了 @全员 或 @指定手机号，补发一条极简提醒（企业微信 markdown 不支持 mentioned_mobile_list）
  if (MENTION_ALL || MENTION_MOBILES.length > 0) {
    const mentionedMobileList = [...MENTION_MOBILES];
    if (MENTION_ALL && !mentionedMobileList.includes('@all')) {
      mentionedMobileList.push('@all');
    }
    try {
      await postJson(WEBHOOK_URL, {
        msgtype: 'text',
        text: {
          content: `新线索提醒 [${record.leadId}]：${record.name}（${record.contact}）已提交官网合作需求，请及时跟进。`,
          mentioned_mobile_list: mentionedMobileList,
        },
      });
    } catch (err) {
      // @ 提醒失败不影响主卡片投递成功
      console.error('[contact-api] mention ping failed:', err?.message || err);
    }
  }
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);

  if (req.method === 'OPTIONS' && url.pathname === '/api/contact') {
    res.writeHead(204, corsHeaders());
    res.end();
    return;
  }

  if (req.method === 'GET' && (url.pathname === '/healthz' || url.pathname === '/api/contact')) {
    json(res, 200, {
      ok: true,
      channel: Boolean(WEBHOOK_URL || DRY_RUN),
      mode: DRY_RUN ? 'dry_run' : WEBHOOK_TYPE,
    });
    return;
  }

  if (req.method !== 'POST' || url.pathname !== '/api/contact') {
    json(res, 404, { error: 'not_found', message: '接口不存在。' });
    return;
  }

  if (!WEBHOOK_URL && !DRY_RUN) {
    json(res, 503, {
      error: 'channel_unavailable',
      message: '企业微信接收通道尚未配置，请联系管理员配置 CONTACT_WEBHOOK_URL。',
    });
    return;
  }

  const ip = getClientIp(req);
  if (!checkRateLimit(ip)) {
    json(res, 429, {
      error: 'rate_limited',
      message: '提交过于频繁，请稍候几分钟后再试。',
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

  // 蜜罐反垃圾字段：正常用户不会填写，直接静默返回成功
  if (payload?.website && String(payload.website).trim()) {
    json(res, 200, { ok: true, leadId: generateLeadId(), message: '需求已提交，我们将尽快与您联系。' });
    return;
  }

  const name = String(payload?.name || '').trim().slice(0, 60);
  const contact = String(payload?.contact || '').trim().slice(0, 100);
  const message = String(payload?.message || '').trim().slice(0, 2000);
  const category = String(payload?.category || '').trim().slice(0, 60);
  const budget = String(payload?.budget || '').trim().slice(0, 60);
  const source = String(payload?.source || req.headers.referer || 'ychuai.cn').trim().slice(0, 160);

  if (!name || !contact || !message) {
    json(res, 400, {
      error: 'validation_error',
      message: '请完整填写您的称呼、联系方式与项目简述。',
    });
    return;
  }

  const record = {
    leadId: generateLeadId(),
    submittedAt: getBeijingTime(),
    name,
    contact,
    category,
    budget,
    message,
    source,
    ip,
  };

  // 先落盘兜底，确保不丢单
  persistLeadLocally(record);

  try {
    await forwardWebhook(record);
    json(res, 200, {
      ok: true,
      leadId: record.leadId,
      message: '需求已直达衍川项目顾问群，我们将在 1 个工作日内与您对接。',
    });
  } catch (err) {
    console.error('[contact-api] webhook forward failed:', err?.message || err);
    json(res, 502, {
      error: 'upstream_error',
      leadId: record.leadId,
      message: '企业微信通道暂时繁忙，请稍后重试。',
    });
  }
});

server.listen(PORT, HOST, () => {
  console.log(`[contact-api] listening on http://${HOST}:${PORT} (mode: ${DRY_RUN ? 'dry_run' : WEBHOOK_TYPE})`);
  if (!WEBHOOK_URL && !DRY_RUN) {
    console.warn('[contact-api] CONTACT_WEBHOOK_URL is not set; POST /api/contact will return 503');
  }
});
