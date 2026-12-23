const test = require('node:test');
const assert = require('node:assert/strict');
const { main } = require('../seed');

test('seed refuses to run in production before connecting to or deleting database data', async (context) => {
  const originalEnvironment = process.env.NODE_ENV;
  process.env.NODE_ENV = 'production';
  context.after(() => {
    if (originalEnvironment === undefined) delete process.env.NODE_ENV;
    else process.env.NODE_ENV = originalEnvironment;
  });

  await assert.rejects(main(), /Seeding dinonaktifkan pada NODE_ENV=production/);
});
