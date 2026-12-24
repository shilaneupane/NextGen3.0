// Vercel entrypoint: serves the tsup bundle, where the '@/...' aliases are already resolved.
// The bare 'hono' import is what Vercel uses to recognise this file as the app.
import 'hono';

export { default } from './dist/index.js';
