const crypto = require('node:crypto');
const { promisify } = require('node:util');

const scrypt = promisify(crypto.scrypt);
const TOKEN_ISSUER = 'paw2uts';
const TOKEN_AUDIENCE = 'paw2uts-api';
const TOKEN_LIFETIME_SECONDS = 60 * 60;
const SCRYPT_PARAMETERS = { N: 16384, r: 8, p: 1 };
const PASSWORD_KEY_LENGTH = 64;

function assertJwtSecret(secret) {
  if (typeof secret !== 'string' || Buffer.byteLength(secret, 'utf8') < 32) {
    throw new Error('JWT_SECRET wajib memiliki panjang minimal 32 byte');
  }
}

function encodeJson(value) {
  return Buffer.from(JSON.stringify(value)).toString('base64url');
}

function signJwt(userId, secret, now = Date.now()) {
  assertJwtSecret(secret);
  const issuedAt = Math.floor(now / 1000);
  const header = encodeJson({ alg: 'HS256', typ: 'JWT' });
  const payload = encodeJson({
    sub: String(userId),
    iss: TOKEN_ISSUER,
    aud: TOKEN_AUDIENCE,
    iat: issuedAt,
    exp: issuedAt + TOKEN_LIFETIME_SECONDS,
  });
  const content = `${header}.${payload}`;
  const signature = crypto.createHmac('sha256', secret).update(content).digest('base64url');

  return `${content}.${signature}`;
}

function verifyJwt(token, secret, now = Date.now()) {
  assertJwtSecret(secret);
  if (typeof token !== 'string') throw new Error('Token tidak valid');

  const parts = token.split('.');
  if (parts.length !== 3) throw new Error('Token tidak valid');

  const [encodedHeader, encodedPayload, encodedSignature] = parts;
  const content = `${encodedHeader}.${encodedPayload}`;
  const expected = crypto.createHmac('sha256', secret).update(content).digest();
  let actual;
  try {
    actual = Buffer.from(encodedSignature, 'base64url');
  } catch {
    throw new Error('Token tidak valid');
  }
  if (actual.length !== expected.length || !crypto.timingSafeEqual(actual, expected)) {
    throw new Error('Token tidak valid');
  }

  let header;
  let payload;
  try {
    header = JSON.parse(Buffer.from(encodedHeader, 'base64url').toString('utf8'));
    payload = JSON.parse(Buffer.from(encodedPayload, 'base64url').toString('utf8'));
  } catch {
    throw new Error('Token tidak valid');
  }

  const nowSeconds = Math.floor(now / 1000);
  if (
    header.alg !== 'HS256'
    || payload.iss !== TOKEN_ISSUER
    || payload.aud !== TOKEN_AUDIENCE
    || typeof payload.sub !== 'string'
    || !payload.sub
    || !Number.isInteger(payload.exp)
    || payload.exp <= nowSeconds
    || !Number.isInteger(payload.iat)
    || payload.iat > nowSeconds
  ) {
    throw new Error('Token tidak valid');
  }

  return payload;
}

async function hashPassword(password) {
  const salt = crypto.randomBytes(16);
  const key = await scrypt(password, salt, PASSWORD_KEY_LENGTH, SCRYPT_PARAMETERS);

  return [
    'scrypt',
    SCRYPT_PARAMETERS.N,
    SCRYPT_PARAMETERS.r,
    SCRYPT_PARAMETERS.p,
    salt.toString('base64url'),
    key.toString('base64url'),
  ].join('$');
}

async function verifyPassword(password, encodedHash) {
  if (typeof encodedHash !== 'string') return false;
  const [algorithm, n, r, p, encodedSalt, encodedKey, ...extra] = encodedHash.split('$');
  if (
    algorithm !== 'scrypt'
    || Number(n) !== SCRYPT_PARAMETERS.N
    || Number(r) !== SCRYPT_PARAMETERS.r
    || Number(p) !== SCRYPT_PARAMETERS.p
    || !encodedSalt
    || !encodedKey
    || extra.length
  ) {
    return false;
  }

  let salt;
  let expected;
  try {
    salt = Buffer.from(encodedSalt, 'base64url');
    expected = Buffer.from(encodedKey, 'base64url');
  } catch {
    return false;
  }
  if (salt.length !== 16 || expected.length !== PASSWORD_KEY_LENGTH) return false;

  const actual = await scrypt(password, salt, PASSWORD_KEY_LENGTH, SCRYPT_PARAMETERS);
  return crypto.timingSafeEqual(actual, expected);
}

module.exports = { hashPassword, signJwt, verifyJwt, verifyPassword };
