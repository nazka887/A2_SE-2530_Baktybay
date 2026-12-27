const Expense = require('../models/expenses.model');

function sendNotFound(res) {
  res.status(404).json({ error: { status: 404, message: 'Expense not found' } });
}

function sendOne(res, expense) {
  if (!expense) {
    sendNotFound(res);
    return;
  }
  res.json({ data: expense });
}

async function list(req, res) {
  const [category] = [].concat(req.query.category ?? []);
  const expenses = await Expense.findAll(category);
  res.json({ count: expenses.length, data: expenses });
}

async function getOne(req, res) {
  sendOne(res, await Expense.findById(req.params.id));
}

async function create(req, res) {
  const expense = await Expense.create(req.body);
  res.status(201).set('Location', `${req.baseUrl}/${expense.id}`).json({ data: expense });
}

async function replace(req, res) {
  sendOne(res, await Expense.update(req.params.id, req.body));
}

async function patch(req, res) {
  sendOne(res, await Expense.update(req.params.id, req.body));
}

async function remove(req, res) {
  const deleted = await Expense.remove(req.params.id);
  if (!deleted) {
    sendNotFound(res);
    return;
  }
  res.status(204).end();
}

module.exports = { list, getOne, create, replace, patch, remove };
