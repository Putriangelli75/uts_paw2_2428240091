const OBJECT_ID_PATTERN = /^[a-f\d]{24}$/i;

function parseAdminUserIds(value) {
  const adminUserIds = String(value || '')
    .split(',')
    .map((id) => id.trim().toLowerCase())
    .filter(Boolean);

  if (!adminUserIds.every((id) => OBJECT_ID_PATTERN.test(id))) {
    throw new Error('ADMIN_USER_IDS harus berisi daftar MongoDB ObjectId 24 karakter yang dipisahkan koma');
  }

  return [...new Set(adminUserIds)];
}

function validateCorsOrigin(value, environment) {
  if (typeof value !== 'string' || !value.trim()) {
    throw new Error('CORS_ORIGIN wajib dikonfigurasi dengan origin frontend yang eksplisit');
  }

  const origin = value.trim();
  if (origin.includes('*')) {
    throw new Error('CORS_ORIGIN harus berupa origin HTTP(S) eksplisit; wildcard tidak diizinkan');
  }

  let parsedOrigin;
  try {
    parsedOrigin = new URL(origin);
  } catch {
    throw new Error('CORS_ORIGIN harus berupa origin frontend HTTP(S) yang valid');
  }

  if (
    !['http:', 'https:'].includes(parsedOrigin.protocol) ||
    parsedOrigin.origin !== origin ||
    parsedOrigin.username ||
    parsedOrigin.password ||
    (environment === 'production' && parsedOrigin.protocol !== 'https:')
  ) {
    throw new Error('CORS_ORIGIN harus berupa origin HTTP(S) eksplisit; production wajib menggunakan HTTPS');
  }

  return origin;
}

function loadConfig(env = process.env) {
  const dbUri = env.DB_URI;
  const jwtSecret = env.JWT_SECRET;
  const port = Number(env.PORT || 3000);
  const corsOrigin = validateCorsOrigin(env.CORS_ORIGIN, env.NODE_ENV);
  const adminUserIds = parseAdminUserIds(env.ADMIN_USER_IDS);

  if (!dbUri) {
    throw new Error('DB_URI wajib dikonfigurasi');
  }
  if (!jwtSecret || Buffer.byteLength(jwtSecret, 'utf8') < 32) {
    throw new Error('JWT_SECRET wajib dikonfigurasi dengan panjang minimal 32 byte');
  }
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error('PORT harus berupa bilangan bulat antara 1 dan 65535');
  }

  return {
    dbUri,
    jwtSecret,
    port,
    corsOrigin,
    adminUserIds,
  };
}

module.exports = { loadConfig, parseAdminUserIds };
