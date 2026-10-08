import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';

export default defineConfig(() => {
  const routeAliases: Record<string, string> = {
    '/user/dashboard.html': '/user-dashboard.html',
    '/user/initiatives.html': '/initiatives.html',
    '/user/polls.html': '/polls.html',
    '/user/damage-reports.html': '/damage-reports.html',
    '/user/projects.html': '/projects.html',
    '/user/impact.html': '/impact.html',
    '/admin/dashboard.html': '/admin-dashboard.html',
    '/admin/manage.html': '/admin-manage.html',
  };

return {
    base: '/Greentech-smart-community/',
    plugins: [
      react(),
      tailwindcss(),
      {
        name: 'smart-community-route-aliases',
        configureServer(server) {
          server.middlewares.use((req, res, next) => {
            if (req.url) {
              const [pathname, search] = req.url.split('?');
              if (routeAliases[pathname]) {
                res.writeHead(302, {
                  Location: routeAliases[pathname] + (search ? `?${search}` : ''),
                });
                res.end();
                return;
              }
            }
            next();
          });
        },
        closeBundle() {
          const distDir = path.resolve(__dirname, 'dist');
          for (const dir of ['js', 'css']) {
            const srcDir = path.resolve(__dirname, dir);
            const destDir = path.resolve(distDir, dir);
            if (fs.existsSync(srcDir) && fs.existsSync(distDir)) {
              fs.cpSync(srcDir, destDir, { recursive: true });
            }
          }
        },
      },
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    build: {
      rollupOptions: {
        input: {
          main: path.resolve(__dirname, 'index.html'),
          login: path.resolve(__dirname, 'login.html'),
          userDashboard: path.resolve(__dirname, 'user-dashboard.html'),
          adminDashboard: path.resolve(__dirname, 'admin-dashboard.html'),
          adminManage: path.resolve(__dirname, 'admin-manage.html'),
          initiatives: path.resolve(__dirname, 'initiatives.html'),
          polls: path.resolve(__dirname, 'polls.html'),
          damageReports: path.resolve(__dirname, 'damage-reports.html'),
          projects: path.resolve(__dirname, 'projects.html'),
          impact: path.resolve(__dirname, 'impact.html'),
        },
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
      proxy: {
        '/api': {
          target: 'http://localhost:5000',
          changeOrigin: true,
        },
      },
    },
  };
});
