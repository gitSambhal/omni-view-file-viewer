import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import {defineConfig} from 'vite';

/**
 * alasql ships a Node-only check, `require.main === module`. In a browser
 * build `require` does not exist, so every alasql import threw at load time.
 */
const alasqlBrowserFix = () => ({
  name: 'alasql-browser-fix',
  enforce: 'pre' as const,
  transform(code: string, id: string) {
    if (!/node_modules[\\/]alasql[\\/]dist[\\/]alasql(\.min|\.fs)?\.js/.test(id)) return null;
    if (!code.includes('require.main')) return null;
    return { code: code.replace(/require\.main\s*===\s*[\w$]+/g, 'false'), map: null };
  },
});

export default defineConfig(() => {
  return {
    plugins: [alasqlBrowserFix(), react(), tailwindcss()],
    optimizeDeps: {
      exclude: ['pdfjs-dist'],
      esbuildOptions: {
        target: 'esnext',
      },
    },
    build: {
      target: 'esnext',
    },
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modifyâfile watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
