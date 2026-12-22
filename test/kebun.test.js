const test = require('node:test');
const assert = require('node:assert/strict');
const Kebun = require('../models/kebunModel');
const kebunController = require('../controllers/kebunController');

test('update kebun trims fields and enables schema validation', async (context) => {
  const updated = { _id: '507f1f77bcf86cd799439011', kode: 'KBN-01', nama: 'Kebun Utama' };
  let updateArguments;
  context.mock.method(Kebun, 'findByIdAndUpdate', async (...args) => {
    updateArguments = args;
    return updated;
  });
  const response = {
    json(data) {
      this.data = data;
      return this;
    },
  };

  await kebunController.update({
    params: { id: updated._id },
    body: { kode: ' KBN-01 ', nama: ' Kebun Utama ' },
  }, response);

  assert.deepEqual(updateArguments, [
    updated._id,
    { kode: 'KBN-01', nama: 'Kebun Utama' },
    { returnDocument: 'after', runValidators: true },
  ]);
  assert.equal(response.data, updated);
});
