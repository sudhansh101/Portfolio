import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '.', '')
  const hosted = env.VERCEL === '1'
  return {
    plugins: [react()],
    define: {
      __CHAT__: Boolean(hosted && env.GROQ_API_KEY),
      __FORM__: Boolean(hosted && env.GOOGLE_SCRIPT_URL),
      __ANALYTICS__: Boolean(hosted && env.VERCEL_ENV === 'production'),
    },
  }
})
