/**
 * Cloudflare Pages Function: POST /api/contact
 * 当站点部署在 Cloudflare Pages 时，自动接管 /api/contact 请求并转发至企业微信群机器人。
 *
 * 环境变量（在 Cloudflare Pages -> Settings -> Environment Variables 中配置）：
 * - CONTACT_WEBHOOK_URL      必填，企业微信群机器人 Webhook URL
 * - CONTACT_MENTION_ALL      可选，设为 "true" 时额外 @所有人
 * - CONTACT_MENTION_MOBILES  可选，逗号分隔的手机号，额外 @指定成员
 */

function jsonResponse(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    },
  });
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
  const buf = new Uint8Array(2);
  crypto.getRandomValues(buf);
  const rand = Array.from(buf, (b) => b.toString(16).padStart(2, '0')).join('').toUpperCase();
  return `YC-${y}${m}${d}-${rand}`;
}

function escapeMd(str) {
  return String(str || '')
    .replace(/\r\n/g, '\n')
    .replace(/[<>]/g, (ch) => (ch === '<' ? '＜' : '＞'))
    .trim();
}

async function postWecom(url, body) {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const text = await res.text();
  let parsed = null;
  try {
    parsed = JSON.parse(text);
  } catch {
    parsed = null;
  }
  if (!res.ok) {
    throw new Error(`wecom_http_${res.status}`);
  }
  if (parsed && typeof parsed.errcode === 'number' && parsed.errcode !== 0) {
    throw new Error(`wecom_err_${parsed.errcode}: ${parsed.errmsg || 'unknown'}`);
  }
}

export async function onRequestOptions() {
  return new Response(null, {
    status: 204,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    },
  });
}

export async function onRequestGet({ env }) {
  return jsonResponse({
    ok: true,
    channel: Boolean(env.CONTACT_WEBHOOK_URL),
    runtime: 'cloudflare-pages',
  });
}

export async function onRequestPost({ request, env }) {
  const webhookUrl = (env.CONTACT_WEBHOOK_URL || '').trim();
  if (!webhookUrl) {
    return jsonResponse(
      {
        error: 'channel_unavailable',
        message: '企业微信接收通道尚未配置，请在部署环境变量中设置 CONTACT_WEBHOOK_URL。',
      },
      503
    );
  }

  let payload;
  try {
    payload = await request.json();
  } catch {
    return jsonResponse({ error: 'invalid_json', message: '提交内容格式不正确。' }, 400);
  }

  // 蜜罐反垃圾
  if (payload?.website && String(payload.website).trim()) {
    return jsonResponse({
      ok: true,
      leadId: generateLeadId(),
      message: '需求已提交，我们将尽快与您联系。',
    });
  }

  const name = String(payload?.name || '').trim().slice(0, 60);
  const contact = String(payload?.contact || '').trim().slice(0, 100);
  const message = String(payload?.message || '').trim().slice(0, 2000);
  const category = String(payload?.category || '').trim().slice(0, 60);
  const budget = String(payload?.budget || '').trim().slice(0, 60);
  const source = String(payload?.source || request.headers.get('referer') || 'ychuai.cn').trim().slice(0, 160);
  const ip = request.headers.get('cf-connecting-ip') || 'unknown';

  if (!name || !contact || !message) {
    return jsonResponse(
      { error: 'validation_error', message: '请完整填写您的称呼、联系方式与项目简述。' },
      400
    );
  }

  const leadId = generateLeadId();
  const submittedAt = getBeijingTime();

  const markdownContent = [
    `## 衍川科技官网 · 新项目需求意向`,
    `> 咨询单号：<font color="info">${leadId}</font>`,
    `> 提交时间：<font color="comment">${submittedAt} (CST)</font>`,
    ``,
    `**客户称呼**：${escapeMd(name)}`,
    `**联系方式**：<font color="warning">${escapeMd(contact)}</font>`,
    `**需求方向**：${escapeMd(category || '未指定')}`,
    `**预算参考**：${escapeMd(budget || '待沟通评估')}`,
    ``,
    `**项目简述**：`,
    `> ${escapeMd(message).replace(/\n/g, '\n> ')}`,
    ``,
    `<font color="comment">来源：${escapeMd(source)} · IP：${escapeMd(ip)}</font>`,
  ].join('\n');

  try {
    await postWecom(webhookUrl, {
      msgtype: 'markdown',
      markdown: { content: markdownContent },
    });

    const mentionAll = /^(1|true|yes)$/i.test(env.CONTACT_MENTION_ALL || '');
    const mentionMobiles = (env.CONTACT_MENTION_MOBILES || '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    if (mentionAll || mentionMobiles.length > 0) {
      const list = [...mentionMobiles];
      if (mentionAll && !list.includes('@all')) list.push('@all');
      try {
        await postWecom(webhookUrl, {
          msgtype: 'text',
          text: {
            content: `新线索提醒 [${leadId}]：${name}（${contact}）已提交官网合作需求，请及时跟进。`,
            mentioned_mobile_list: list,
          },
        });
      } catch {
        // 忽略 @ 提醒异常
      }
    }

    return jsonResponse({
      ok: true,
      leadId,
      message: '需求已直达衍川项目顾问群，我们将在 1 个工作日内与您对接。',
    });
  } catch {
    return jsonResponse(
      { error: 'upstream_error', leadId, message: '企业微信通道暂时繁忙，请稍后重试。' },
      502
    );
  }
}
