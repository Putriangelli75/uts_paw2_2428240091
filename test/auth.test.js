const test = require('node:test');
const assert = require('node:assert/strict');
const { hashPassword, signJwt, verifyJwt, verifyPassword } = require('../utils/auth');
const createAuthenticateToken = require('../middlewares/authenticateToken');
const { validateLogin, validateRegistration } = require('../utils/authValidation');
const { loadConfig } = require('../config');

const secret = 'a-test-secret-that-is-at-least-32-bytes';

test('registration validation normalizes email and rejects weak passwords', () => {
  assert.deepEqual(validateRegistration({
    name: '  Test User ',
    email: ' TEST@example.com ',
    password: 'strongpass1',
    role: 'admin',
  }), {
    data: { name: 'Test User', email: 'test@example.com', password: 'strongpass1' },
  });
  assert.ok(validateRegistration({ name: 'Test', email: 'bad', password: 'short' }).errors);
  assert.ok(validateLogin({ email: 'test@example.com', password: '' }).errors);
});

test('password hashes verify without retaining the original password', async () => {
  const password = 'correct horse battery';
  const hash = await hashPassword(password);

  assert.match(hash, /^scrypt\$/);
  assert.ok(!hash.includes(password));
  assert.equal(await verifyPassword(password, hash), true);
  assert.equal(await verifyPassword('wrong password', hash), false);
});

test('protected route accepts a valid Bearer JWT and rejects missing or invalid tokens', () => {
  const middleware = createAuthenticateToken(secret);
  const token = signJwt('user-123', secret);
  let attachedUser;
  let nextCalled = false;
  const authorizedResponse = { status() { return this; }, json() { return this; } };
  middleware({
    get: () => `Bearer ${token}`,
    set user(value) { attachedUser = value; },
  }, authorizedResponse, () => { nextCalled = true; });
  assert.deepEqual(attachedUser, { id: 'user-123' });
  assert.equal(nextCalled, true);
  assert.equal(verifyJwt(token, secret).sub, 'user-123');

  for (const authorization of ['', 'Basic abc', 'Bearer invalid']) {
    let status;
    let next = false;
    const response = {
      status(value) { status = value; return this; },
      json() { return this; },
    };
    middleware({ get: () => authorization }, response, () => { next = true; });
    assert.equal(status, 401);
    assert.equal(next, false);
  }
});

test('JWT rejects tampering and expired tokens', () => {
  const issuedAt = 1_800_000_000_000;
  const token = signJwt('user-123', secret, issuedAt);

  assert.throws(() => verifyJwt(`${token.slice(0, -1)}x`, secret, issuedAt));
  assert.throws(() => verifyJwt(token, secret, issuedAt + 60 * 60 * 1000));
});

test('configuration requires a database URI and a sufficiently long JWT secret', () => {
  assert.throws(() => loadConfig({ DB_URI: 'mongodb://localhost/test', JWT_SECRET: 'too-short' }));
  assert.throws(() => loadConfig({ JWT_SECRET: secret }));
  assert.deepEqual(loadConfig({ DB_URI: 'mongodb://localhost/test', JWT_SECRET: secret }), {
    dbUri: 'mongodb://localhost/test',
    jwtSecret: secret,
    port: 3000,
  });
});
