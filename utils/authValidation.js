const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validateRegistration(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return { errors: ['Request body harus berupa objek'] };
  }

  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  const password = typeof body.password === 'string' ? body.password : '';
  const errors = [];

  if (name.length < 2 || name.length > 80) errors.push('Nama wajib diisi (2-80 karakter)');
  if (email.length > 254 || !EMAIL_PATTERN.test(email)) errors.push('Email tidak valid');
  if (password.length < 8 || password.length > 128) {
    errors.push('Password wajib terdiri dari 8-128 karakter');
  }

  return errors.length ? { errors } : { data: { name, email, password } };
}

function validateLogin(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return { errors: ['Request body harus berupa objek'] };
  }

  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  const password = typeof body.password === 'string' ? body.password : '';
  const errors = [];
  if (email.length > 254 || !EMAIL_PATTERN.test(email)) errors.push('Email tidak valid');
  if (!password || password.length > 128) errors.push('Password wajib diisi');

  return errors.length ? { errors } : { data: { email, password } };
}

module.exports = { validateLogin, validateRegistration };
