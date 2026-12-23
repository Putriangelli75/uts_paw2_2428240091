function createRateLimiter({ limit, windowMs, now = Date.now }) {
  const clients = new Map();
  let requestCount = 0;

  return function rateLimiter(req, res, next) {
    const currentTime = now();
    requestCount += 1;
    if (requestCount % 1024 === 0) {
      for (const [clientId, client] of clients) {
        if (currentTime >= client.resetAt) clients.delete(clientId);
      }
    }

    const clientId = req.ip || req.socket?.remoteAddress || 'unknown';
    let client = clients.get(clientId);

    if (!client || currentTime >= client.resetAt) {
      client = { count: 0, resetAt: currentTime + windowMs };
      clients.set(clientId, client);
    }

    client.count += 1;
    const remaining = Math.max(0, limit - client.count);
    res.set('RateLimit-Limit', String(limit));
    res.set('RateLimit-Remaining', String(remaining));
    res.set('RateLimit-Reset', String(Math.ceil(client.resetAt / 1000)));

    if (client.count > limit) {
      res.set('Retry-After', String(Math.max(1, Math.ceil((client.resetAt - currentTime) / 1000))));
      return res.status(429).json({ message: 'Terlalu banyak percobaan; coba lagi nanti' });
    }

    return next();
  };
}

module.exports = createRateLimiter;
