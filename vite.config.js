import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';

// Đưa hết JS và CSS vào index.html. Lúc Vercel chuyển bản, HTML và JS ở file riêng có thể đến từ hai bản khác nhau
// và app bị thiếu file; một file duy nhất thì luôn khớp.
const singleFile = {
  name: 'single-file',
  apply: 'build',
  generateBundle: {
    order: 'post', // sau khi Vite đã điền xong các chỗ giữ chỗ trong JS
    handler(_, bundle) {
      const html = bundle['index.html'];
      const inline = (tag, file, wrap) => {
        if (!tag.test(html.source)) this.error(`single-file: no tag for ${file}`);
        html.source = html.source.replace(tag, () => wrap);
        delete bundle[file];
      };
      for (const [file, out] of Object.entries(bundle)) {
        const src = `[^>]*"[^"]*${file.replace(/[.]/g, '\\.')}"[^>]*>`;
        // hai chuỗi này nằm trong JS sẽ làm trình duyệt hiểu nhầm chỗ kết thúc thẻ script
        if (out.type === 'chunk') inline(new RegExp(`<script${src}</script>`), file, `<script type="module">${out.code.replace(/<\/script/gi, '<\\/script').replace(/<!--/g, '<\\!--')}</script>`);
        else if (file.endsWith('.css')) inline(new RegExp(`<link${src}`), file, `<style>${out.source}</style>`);
      }
    },
  },
};

// base './' so the build also works from a sub-path (e.g. GitHub Pages).
export default defineConfig({ base: './', plugins: [vue(), singleFile], build: { rolldownOptions: { output: { codeSplitting: false } } } });
