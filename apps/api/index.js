// Vercel entrypoint: serves the tsup bundle, where the '@/...' aliases are already resolved.
// The bare 'hono' import is what Vercel uses to recognise this file as the app.
import 'hono';

export { default } from './dist/index.js';

// Vercel only packs the files it can see being used. These are opened later, when a PDF ticket is made.
const pdfFonts = [
  new URL('../../node_modules/@fontsource/inter/package.json', import.meta.url),
  new URL(
    '../../node_modules/@fontsource/inter/files/inter-latin-400-normal.woff',
    import.meta.url
  ),
  new URL(
    '../../node_modules/@fontsource/inter/files/inter-latin-700-normal.woff',
    import.meta.url
  ),
  new URL(
    '../../node_modules/@fontsource/inter/files/inter-latin-ext-400-normal.woff',
    import.meta.url
  ),
  new URL(
    '../../node_modules/@fontsource/inter/files/inter-latin-ext-700-normal.woff',
    import.meta.url
  ),
  new URL('../../node_modules/@fontsource/noto-sans-devanagari/package.json', import.meta.url),
  new URL(
    '../../node_modules/@fontsource/noto-sans-devanagari/files/noto-sans-devanagari-devanagari-400-normal.woff',
    import.meta.url
  ),
  new URL(
    '../../node_modules/@fontsource/noto-sans-devanagari/files/noto-sans-devanagari-devanagari-700-normal.woff',
    import.meta.url
  )
];
void pdfFonts;
