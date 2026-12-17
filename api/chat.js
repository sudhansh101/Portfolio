// Vercel server function. Keep the provider key outside the frontend.
const instructions = [
  'You are the MAV&CO studio assistant. Limit answers to our studio, contacts, services and work. Answer briefly and plainly. Never invent a price, result, project, availability date or client fact. Direct visitors to Contact for quotes.',
  'India. Sudhanshu Agrawal leads engineering and Veer Singh Pujari leads product. Both are co-founders. Email maverricdev@gmail.com. WhatsApp +91 72491 30838.',
  'Services include React websites and portals, mobile apps for iOS and Android, SEO and infrastructure, AI assistants and automation.',
  'Our projects are Jarvis 2.0 (our own real-time voice and gesture assistant that demonstrated virtual engine disassembly), Nexus Solar Energy (Next.js enquiries site), Aura Hospitality (room and table booking app) and MedSync Health (doctor and patient portal).',
].join(' ')

export default async function chat(req, res) {
  if (req.method !== 'POST') return res.status(405).end()
  const key = process.env.GROQ_API_KEY
  if (!key) return res.status(503).end()
  const messages = req.body?.messages
  if (
    !Array.isArray(messages) ||
    messages.length > 7 ||
    messages.at(-1)?.role !== 'user' ||
    !messages.every(
      (m) =>
        ['user', 'assistant'].includes(m?.role) &&
        typeof m.content === 'string' &&
        m.content.trim() &&
        m.content.length <= (m.role === 'user' ? 500 : 2000),
    )
  )
    return res.status(400).end()
  try {
    const r = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + key, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'llama-3.3-70b-versatile',
        max_tokens: 225,
        temperature: 0.3,
        messages: [
          { role: 'system', content: instructions },
          ...messages.map(({ role, content }) => ({ role, content })),
        ],
      }),
      signal: AbortSignal.timeout(14000),
    })
    if (!r.ok) return res.status(502).end()
    const reply = (await r.json()).choices?.[0]?.message?.content
    if (!reply) return res.status(502).end()
    return res.status(200).json({ reply })
  } catch {
    return res.status(502).end()
  }
}
