const CustomerModel = require('../models/customer');
const { AppError } = require('../lib/http');

const create = async (postData) => {
  const existing = await CustomerModel.findOne({
    $or: [{ email: postData.email }, { walletAddress: postData.walletAddress }],
  }).lean();

  if (existing) {
    throw new AppError('Customer already exists with this email or wallet address', 409);
  }

  return CustomerModel.create(postData);
};

const getAll = (filter = {}) => CustomerModel.find(filter).lean();
const getOne = (filter = {}) => CustomerModel.findOne(filter).lean();
const getById = (id) => CustomerModel.findById(id).lean();
const updateById = (id, payload) => CustomerModel.findByIdAndUpdate(id, payload, { new: true }).lean();

module.exports = { create, getAll, getOne, getById, updateById };
