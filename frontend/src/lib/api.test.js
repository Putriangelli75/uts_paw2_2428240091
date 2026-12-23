import test from 'node:test'
import assert from 'node:assert/strict'
import { ApiError, request } from './api.js'

test('request sends Bearer credentials and JSON bodies', async (context) => {
  let fetchOptions
  let requestUrl
  context.mock.method(globalThis, 'fetch', async (url, options) => {
    requestUrl = url
    fetchOptions = options
    return new Response(JSON.stringify({ ok: true }), {
      status: 201,
      headers: { 'Content-Type': 'application/json' },
    })
  })

  const result = await request('/bibit', {
    token: 'signed-token',
    method: 'POST',
    body: { namaTanaman: 'Tomat' },
  })

  assert.deepEqual(result, { ok: true })
  assert.equal(requestUrl, '/api/bibit')
  assert.equal(fetchOptions.method, 'POST')
  assert.equal(fetchOptions.headers.Authorization, 'Bearer signed-token')
  assert.equal(fetchOptions.headers['Content-Type'], 'application/json')
  assert.deepEqual(JSON.parse(fetchOptions.body), { namaTanaman: 'Tomat' })
})

test('request returns an empty result for deletes and reports API validation errors', async (context) => {
  context.mock.method(globalThis, 'fetch', async () => new Response(null, { status: 204 }))
  assert.equal(await request('/bibit/example', { method: 'DELETE', token: 'token' }), null)

  context.mock.method(globalThis, 'fetch', async () => new Response(JSON.stringify({
    message: 'Data tidak valid',
    detail: ['stok wajib diisi'],
  }), {
    status: 400,
    headers: { 'Content-Type': 'application/json' },
  }))

  await assert.rejects(
    request('/bibit', { method: 'POST', body: {} }),
    (error) => error instanceof ApiError
      && error.status === 400
      && error.message === 'Data tidak valid'
      && error.details[0] === 'stok wajib diisi',
  )
})
