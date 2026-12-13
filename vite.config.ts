import { defineConfig, loadEnv, Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

function localChatDevPlugin(): Plugin {
  return {
    name: 'local-api-chat-dev',
    configureServer(server) {
      const env = loadEnv('development', process.cwd(), '')
      const geminiKey = (env.GEMINI_API_KEY || process.env.GEMINI_API_KEY || '').trim()
      const demoKey = (env.DEMO_ACCESS_KEY || process.env.DEMO_ACCESS_KEY || 'lokesh-dev-2026').trim()

      server.middlewares.use('/api/chat', (req, res, next) => {
        if (req.method !== 'POST') {
          if (req.method === 'OPTIONS') {
            res.statusCode = 204
            res.end()
            return
          }
          next()
          return
        }

        const chunks: Uint8Array[] = []
        req.on('data', (chunk: Uint8Array) => chunks.push(chunk))
        req.on('end', async () => {
          res.setHeader('Content-Type', 'application/json')
          try {
            const rawBody = Buffer.concat(chunks).toString('utf8')
            const parsed = JSON.parse(rawBody || '{}')
            if (parsed.action === 'verify') {
              const ok = Boolean(parsed.accessKey && parsed.accessKey.trim() === demoKey)
              res.statusCode = ok ? 200 : 401
              res.end(JSON.stringify({ ok, unlocked: ok }))
              return
            }
            if (parsed.presetId && parsed.presetId !== 'portfolio') {
              if (!parsed.accessKey || parsed.accessKey.trim() !== demoKey) {
                res.statusCode = 401
                res.end(JSON.stringify({ ok: false, unauthorized: true, reason: 'private_demo_locked' }))
                return
              }
            }
            if (!geminiKey) {
              res.statusCode = 200
              res.end(JSON.stringify({ ok: false, fallbackRequired: true, reason: 'local_dev_no_key' }))
              return
            }
            const mod = await server.ssrLoadModule('/api/chat.ts')
            const webRequest = new Request('http://127.0.0.1:5173/api/chat', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: rawBody,
            })
            process.env.GEMINI_API_KEY = geminiKey
            process.env.DEMO_ACCESS_KEY = demoKey
            const webResponse = await mod.POST(webRequest)
            const responseText = await webResponse.text()
            res.statusCode = webResponse.status
            res.end(responseText)
          } catch {
            res.statusCode = 200
            res.end(JSON.stringify({ ok: false, fallbackRequired: true, reason: 'dev_handler_fallback' }))
          }
        })
      })
    },
  }
}

export default defineConfig({
  plugins: [react(), tailwindcss(), localChatDevPlugin()],
  server: {
    host: '127.0.0.1',
    port: 5173,
  },
})
