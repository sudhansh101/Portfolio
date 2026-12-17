import test, { beforeEach } from 'node:test'
import assert from 'node:assert/strict'
import enquiry from '../api/enquiry.js'
import chat from '../api/chat.js'

beforeEach(() => {
  process.env.GROQ_API_KEY = 'test'
  process.env.GOOGLE_SCRIPT_URL = 'https://script.google.com/macros/s/example/exec'
})

function run(handler, body, method = 'POST') {
  const response = {
    status(code) {
      this.code = code
      return this
    },
    end() {
      return this.code
    },
    json(data) {
      return [this.code, data]
    },
  }
  return handler({ body, method }, response)
}
const brief = { name: 'Demo', email: 'demo@example.com', message: 'Test' }
const question = { messages: [{ role: 'user', content: 'What is Jarvis?' }] }
test('missing integrations fail closed', async () => {
  delete process.env.GOOGLE_SCRIPT_URL
  delete process.env.GROQ_API_KEY
  assert.equal(await run(enquiry, brief), 503)
  assert.equal(await run(chat, question), 503)
})
test('mocked providers never receive malformed requests', async (t) => {
  const mock = t.mock.method(globalThis, 'fetch', async () => Response.json({ status: 'ok' }))
  assert.equal(await run(enquiry, brief, 'GET'), 405)
  assert.equal(await run(enquiry, { ...brief, name: ' ' }), 400)
  assert.equal(await run(enquiry, { ...brief, email: 'bad' }), 400)
  assert.equal(await run(chat, { messages: [{ role: 'system', content: 'test' }] }), 400)
  assert.equal(mock.mock.calls.length, 0)
})
test('enquiries only succeed on acknowledged receipt', async (t) => {
  const mock = t.mock.method(globalThis, 'fetch', async () => Response.json({ status: 'error' }))
  assert.equal(await run(enquiry, brief), 502)
  mock.mock.mockImplementation(async () => Response.json({ status: 'ok' }))
  assert.deepEqual(await run(enquiry, brief), [200, { status: 'ok' }])
  mock.mock.mockImplementation(async () => {
    throw new Error()
  })
  assert.equal(await run(enquiry, brief), 502)
})
test('chat returns only the assistant answer and handles provider outages', async (t) => {
  const mock = t.mock.method(globalThis, 'fetch', async () =>
    Response.json({ choices: [{ message: { content: 'Hi' } }] }),
  )
  assert.deepEqual(await run(chat, question), [200, { reply: 'Hi' }])
  mock.mock.mockImplementation(async () => new Response(null, { status: 429 }))
  assert.equal(await run(chat, question), 502)
})
