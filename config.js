function loadConfig(env = process.env) {
  const dbUri = env.DB_URI;
  const jwtSecret = env.JWT_SECRET;
  const port = Number(env.PORT || 3000);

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
  };
}

module.exports = { loadConfig };
