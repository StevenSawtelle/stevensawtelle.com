// @ts-check
import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://www.stevensawtelle.com',
  // Emit /blog/foo.html rather than /blog/foo/index.html so URLs match the
  // old Jekyll site exactly (/blog/foo, no trailing slash).
  build: { format: 'file' },
  // Keep source whitespace: compression was gluing inline links to the word
  // before them ("for<a>iOS</a>").
  compressHTML: false,
});
