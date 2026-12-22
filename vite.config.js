import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import { UNITS } from './mock/units.js';

// Mock API: dev trả JSON qua middleware, build ghi thành file tĩnh dist/api/units.json.
const mockApi = {
  name: 'mock-api',
  configureServer(server) {
    server.middlewares.use('/api/units.json', (req, res) => {
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.end(JSON.stringify(UNITS));
    });
  },
  generateBundle() { this.emitFile({ type: 'asset', fileName: 'api/units.json', source: JSON.stringify(UNITS) }); },
};

// base './' so the build also works from a sub-path (e.g. GitHub Pages).
export default defineConfig({ base: './', plugins: [vue(), mockApi] });
