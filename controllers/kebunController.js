const mongoose = require('mongoose');
const Kebun = require('../models/kebunModel');
const { errorHttp } = require('../middlewares/errorHandler');

exports.create = async (req, res) => {
  const { kode, nama } = req.body;
  const kebun = await Kebun.create({ kode, nama });
  res.status(201).json(kebun);
};

exports.update = async (req, res) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    throw errorHttp(400, 'Format ID kebun tidak valid');
  }

  const { kode, nama } = req.body || {};
  if (typeof kode !== 'string' || !kode.trim() || typeof nama !== 'string' || !nama.trim()) {
    throw errorHttp(400, 'Kode dan nama kebun wajib diisi');
  }

  const data = await Kebun.findByIdAndUpdate(
    req.params.id,
    { kode: kode.trim(), nama: nama.trim() },
    { returnDocument: 'after', runValidators: true }
  );
  if (!data) throw errorHttp(404, 'Data kebun tidak ditemukan');
  res.json(data);
};

exports.getAll = async (req, res) => {
  res.json(await Kebun.find().sort({ kode: 1 }));
};