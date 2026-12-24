export const clientEnv = {
  backendURL: process.env.NEXT_PUBLIC_BACKEND_URL ?? 'http://localhost:8700',
  frontendURL: process.env.NEXT_PUBLIC_FRONTEND_URL ?? 'http://localhost:3700'
};
