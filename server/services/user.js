const UserModel = require('../models/User');
const { AppError } = require('../lib/http');

const create = async (postData) => {
  const existing = await UserModel.findOne({
    $or: [{ email: postData.email }, { walletAddress: postData.walletAddress }],
  }).lean();

  if (existing) {
    throw new AppError('Company already exists with this email or wallet address', 409);
  }

  return UserModel.create(postData);
};

const getAll = (filter = {}) => UserModel.find(filter).lean();
const getOne = (filter = {}) => UserModel.findOne(filter).lean();
const getById = (id) => UserModel.findById(id).lean();
const updateById = (id, payload) => UserModel.findByIdAndUpdate(id, payload, { new: true }).lean();

module.exports = { create, getAll, getOne, getById, updateById };
