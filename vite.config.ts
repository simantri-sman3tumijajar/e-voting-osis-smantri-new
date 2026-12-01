import vue from '@vitejs/plugin-vue';
import path from 'path';
import {defineConfig} from 'vite';

export default defineConfig(() => {
  return {
    plugins: [
      vue(),
      {
        name: 'disable-hmr-websocket-client',
        apply: 'serve',
        enforce: 'post',
        transform(code, id) {
          if (id.includes('vite/dist/client/client.mjs') || id.endsWith('/@vite/client')) {
            return code.replace(
              'transport.connect(createHMRHandler(handleMessage));',
              '/* HMR WebSocket disabled */'
            );
          }
        },
      },
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, './src'),
      },
    },
    server: {
      // HMR and Vite WebSocket are disabled to avoid websocket reconnect errors across proxies and iframe environments.
      hmr: false,
      ws: false,
      watch: {
        ignored: (filePath: string) => {
          return (
            filePath.includes('/data/') ||
            filePath.includes('data/') ||
            filePath.includes('eosis_state') ||
            filePath.endsWith('.json') ||
            (!filePath.includes('/src/') && !filePath.includes('index.html'))
          );
        },
      },
    },
  };
});
