# 广州衍川科技有限公司官方网站

广州衍川科技有限公司（衍川科技）官网源码。线上地址：<https://ychuai.cn/>。

这是一个 Vite + React + Tailwind 站点。

## 本地开发

```bash
npm install
npm run dev
npm run build
```

## 部署示例

- Nginx 配置样例：`deploy/nginx-ychuai.cn.conf.example`
- 联系表单服务端中转：`deploy/contact-api.mjs`

Webhook 只放在服务端环境变量里，变量名见 `.env.example`。不要把真实 Webhook、密钥或 `.env` 提交到仓库。

## 可选：Cloudflare Pages

也可以把本仓库接到 Cloudflare Pages。框架预设选 Vite，构建命令 `npm run build`，输出目录 `dist`。

## 上线前配置

`src/data/siteData.js` 中的 `contactEmail`、`icpNumber`、`policeRecord` 和 `legalEffectiveDate` 在信息确认前保持为空。未取得本站备案号前不要填写备案号。
