export default async function enquiry(req, res) {
  if (req.method !== 'POST') return res.status(405).end()
  const target = process.env.GOOGLE_SCRIPT_URL
  if (!target || !target.startsWith('https://script.google.com/macros/s/')) return res.status(503).end()
  const limits = { name: 80, email: 150, phone: 24, budget: 80, message: 1080 }
  const data = {}
  for (const [key, limit] of Object.entries(limits)) {
    const value = req.body?.[key] ?? ''
    if (typeof value !== 'string' || value.length > limit) return res.status(400).end()
    data[key] = value.trim()
  }
  if (
    !data.name ||
    !data.message ||
    /[\r\n]/.test(data.name) ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)
  )
    return res.status(400).end()
  try {
    const response = await fetch(target, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(data),
      signal: AbortSignal.timeout(14000),
    })
    if (!response.ok || (await response.json()).status !== 'ok') return res.status(502).end()
    return res.status(200).json({ status: 'ok' })
  } catch {
    return res.status(502).end()
  }
}
