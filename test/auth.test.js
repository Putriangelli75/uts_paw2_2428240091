const test = require('node:test');
const assert = require('node:assert/strict');
const { hashPassword, signJwt, verifyJwt, verifyPassword } = require('../utils/auth');
const createAuthenticateToken = require('../middlewares/authenticateToken');
const createRequireAdmin = require('../middlewares/requireAdmin');
const createRateLimiter = require('../middlewares/rateLimiter');
const { validateLogin, validateRegistration } = require('../utils/authValidation');
const { loadConfig, parseAdminUserIds } = require('../config');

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
  const baseConfig = {
    DB_URI: 'mongodb://localhost/test',
    JWT_SECRET: secret,
    CORS_ORIGIN: 'https://garden.example.com',
  };
  assert.throws(() => loadConfig({ ...baseConfig, JWT_SECRET: 'too-short' }));
  assert.throws(() => loadConfig({ ...baseConfig, DB_URI: undefined }));
  assert.deepEqual(loadConfig(baseConfig), {
    dbUri: 'mongodb://localhost/test',
    jwtSecret: secret,
    port: 3000,
    corsOrigin: 'https://garden.example.com',
    adminUserIds: [],
  });
});

test('configuration requires an explicit CORS origin and validates admin ObjectIds', () => {
  const baseConfig = {
    DB_URI: 'mongodb://localhost/test',
    JWT_SECRET: secret,
  };

  assert.throws(() => loadConfig({ ...baseConfig }), /CORS_ORIGIN wajib/);
  assert.throws(() => loadConfig({ ...baseConfig, CORS_ORIGIN: '*' }), /origin HTTP\(S\) eksplisit/);
  assert.throws(() => loadConfig({
    ...baseConfig,
    CORS_ORIGIN: 'http://garden.example.com',
    NODE_ENV: 'production',
  }), /production wajib menggunakan HTTPS/);
  assert.throws(() => parseAdminUserIds('507f1f77bcf86cd79943901z'), /ObjectId 24 karakter/);
  assert.deepEqual(parseAdminUserIds('507F1F77BCF86CD799439011, 507f1f77bcf86cd799439011'), [
    '507f1f77bcf86cd799439011',
  ]);
});

test('admin authorization fails closed without configuration and requires an existing allowlisted user', async () => {
  const adminId = '507f1f77bcf86cd799439011';
  const responseFor = () => ({
    statusCode: 200,
    status(code) { this.statusCode = code; return this; },
    json(body) { this.body = body; return this; },
  });

  const unconfiguredResponse = responseFor();
  await createRequireAdmin([])({ user: { id: adminId } }, unconfiguredResponse, () => {
    assert.fail('must not authorize writes without an admin allowlist');
  });
  assert.equal(unconfiguredResponse.statusCode, 503);
  assert.match(unconfiguredResponse.body.message, /ADMIN_USER_IDS/);

  let userExists = true;
  const requireAdmin = createRequireAdmin([adminId], async () => userExists);
  const nonAdminResponse = responseFor();
  await requireAdmin({ user: { id: '507f1f77bcf86cd799439012' } }, nonAdminResponse, () => {
    assert.fail('must not authorize users outside the allowlist');
  });
  assert.equal(nonAdminResponse.statusCode, 403);

  userExists = false;
  const deletedAdminResponse = responseFor();
  await requireAdmin({ user: { id: adminId } }, deletedAdminResponse, () => {
    assert.fail('must not authorize a configured ID without an existing user');
  });
  assert.equal(deletedAdminResponse.statusCode, 403);

  userExists = true;
  let nextCalled = false;
  await requireAdmin({ user: { id: adminId } }, responseFor(), () => { nextCalled = true; });
  assert.equal(nextCalled, true);
});

test('rate limiter rejects excess attempts until the configured window expires', () => {
  let currentTime = 1_800_000_000_000;
  const middleware = createRateLimiter({ limit: 2, windowMs: 60_000, now: () => currentTime });
  const responseFor = () => ({
    statusCode: 200,
    headers: {},
    set(name, value) { this.headers[name] = value; return this; },
    status(code) { this.statusCode = code; return this; },
    json(body) { this.body = body; return this; },
  });
  const run = (ip) => {
    const response = responseFor();
    let nextCalled = false;
    middleware({ ip }, response, () => { nextCalled = true; });
    return { response, nextCalled };
  };

  assert.equal(run('192.0.2.1').nextCalled, true);
  assert.equal(run('192.0.2.1').nextCalled, true);
  const limited = run('192.0.2.1');
  assert.equal(limited.response.statusCode, 429);
  assert.equal(limited.response.headers['Retry-After'], '60');
  assert.equal(run('192.0.2.2').nextCalled, true);

  currentTime += 60_000;
  assert.equal(run('192.0.2.1').nextCalled, true);
});
