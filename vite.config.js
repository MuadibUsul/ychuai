import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    // 仅本地 dev 把 /api 转到服务端中转。
    proxy: {
      '/api': 'http://127.0.0.1:8787',
    },
  },
  preview: {
    // 明确不继承 dev 代理。未启动 contact-api 时，预览里 /api/contact 应失败，而不是假成功。
    proxy: {},
  },
});
