import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Standalone Profile-tab dev server. Runs on 5175 to avoid clashing with
// archi-tinder (5174), archithon-app, and the Flask design preview (5001).
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5175,
    host: true,   // LAN 노출 — 같은 와이파이의 폰에서 접속 가능
  },
})
