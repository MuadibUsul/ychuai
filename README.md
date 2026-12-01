# 广州衍川科技有限公司官方网站（ychuai.cn）

Vite + React + Tailwind CSS 构建，内置企业微信群机器人需求线索归集通道（同时支持自有 VPS Nginx 部署与 Cloudflare Pages Functions 部署）。

## 本地开发与联调

```bash
npm install

# 终端 1：启动前端（自动将 /api 代理至 127.0.0.1:8787）
npm run dev

# 终端 2：启动联系表单后端（本地无真实 Webhook 时可开启 DRY_RUN 演练）
CONTACT_DRY_RUN=true npm run api
```

生产构建：

```bash
npm run build
```

## 企业微信群归集配置（3 步上线）

1. 在目标**企业微信群**右上角 → **群机器人** → **添加机器人** → 复制生成的 Webhook 地址（形如 `https://qyapi.weixin.qq.com/cgi-bin/webhook/send?key=...`）。
2. 按实际部署方式配置环境变量（切勿把 Webhook 写进 `VITE_` 变量或提交到 Git）：

### 方式 A：自有服务器（Nginx + systemd）
- Nginx 参考 `deploy/nginx-ychuai.cn.conf.example` 将 `/api/contact` 反代至 `http://127.0.0.1:8787`。
- 创建 `/etc/ychuai/contact-api.env`：
  ```env
  CONTACT_WEBHOOK_URL=https://qyapi.weixin.qq.com/cgi-bin/webhook/send?key=你的KEY
  CONTACT_MENTION_ALL=false
  # CONTACT_MENTION_MOBILES=13800138000
  ```
- 使用 `deploy/ychuai-contact-api.service.example` 配置 systemd 常驻守护进程。
- 所有线索在推送企业微信前会自动落盘至 `data/leads.jsonl` 兜底，防止极端网络故障丢单。

### 方式 B：Cloudflare Pages
- 本仓库已内置 `functions/api/contact.js`，Cloudflare Pages 会自动将其部署为 `/api/contact` 边缘函数。
- 在 Cloudflare Pages 控制台 → **Settings → Environment Variables** 中添加 `CONTACT_WEBHOOK_URL`（以及可选的 `CONTACT_MENTION_ALL` / `CONTACT_MENTION_MOBILES`），重新部署即可生效。

## 上线前配置

`src/data/siteData.js` 中的 `contactEmail`、`icpNumber`、`policeRecord` 和 `legalEffectiveDate` 在信息确认前保持为空。未取得本站备案号前不要填写备案号。
