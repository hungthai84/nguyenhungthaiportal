import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import {defineConfig, type Plugin} from 'vite';
import {injectThemeBootScriptIntoHtml} from './src/config/ui/themeBootScript.ts';

function resolvePreviewAllowedHosts(): string[] {
  const hosts = new Set<string>(['localhost', '127.0.0.1', '::1']);
  for (const rawUrl of [process.env.APP_URL, process.env.SHARED_APP_URL]) {
    if (!rawUrl) continue;
    try {
      const parsed = new URL(rawUrl);
      if ((parsed.protocol === 'http:' || parsed.protocol === 'https:') && parsed.hostname) {
        hosts.add(parsed.hostname.toLowerCase());
      }
    } catch {
      // Ignore malformed URL env values
    }
  }
  if (process.env.DISABLE_HMR === 'true') {
    hosts.add('.run.app');
    hosts.add('.usercontent.goog');
  }
  return Array.from(hosts);
}

function themeBootScriptPlugin(): Plugin {
  return {
    name: 'theme-boot-script-sync',
    transformIndexHtml(html) {
      return injectThemeBootScriptIntoHtml(html);
    },
  };
}

export default defineConfig(() => {
  return {
    plugins: [react(), tailwindcss(), themeBootScriptPlugin()],
    resolve: {
      alias: {
        '@': path.resolve(import.meta.dirname, './src'),
      },
    },
    server: {
      host: '0.0.0.0',
      port: 3000,
      allowedHosts: resolvePreviewAllowedHosts(),
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
    build: {
      rollupOptions: {
        output: {
          manualChunks(id: string) {
            if (id.includes('node_modules/firebase') || id.includes('node_modules/@firebase')) {
              return 'vendor-firebase';
            }
            if (id.includes('node_modules/motion') || id.includes('node_modules/framer-motion')) {
              return 'vendor-motion';
            }
            if (id.includes('node_modules/lucide-react')) {
              return 'vendor-icons';
            }
            return undefined;
          },
        },
      },
    },
  };
});
