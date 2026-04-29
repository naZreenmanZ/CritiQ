const QuestionSetModel = require('../models/Question');

const create = (postData) => QuestionSetModel.create(postData);
const getAll = (filter = {}) => QuestionSetModel.find(filter).lean();
const getOne = (filter = {}) => QuestionSetModel.findOne(filter).lean();
const getById = (id) => QuestionSetModel.findById(id).lean();
const updateById = (id, payload) => QuestionSetModel.findByIdAndUpdate(id, payload, { new: true }).lean();

module.exports = { create, getAll, getOne, getById, updateById };
