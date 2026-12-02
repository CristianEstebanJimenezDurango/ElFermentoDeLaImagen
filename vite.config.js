import { defineConfig } from 'vite';

export default defineConfig({
  // Use '/your-repo-name/' if deploying to https://<user>.github.io/<your-repo-name>/
  // Use '/' only if you attach a custom domain via public/CNAME
  base: '/el-fermento-de-la-imagen/',
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
  },
});