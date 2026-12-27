const express = require('express');
const controller = require('../controllers/expenses.controller');
const validate = require('../middleware/validate');
const methodNotAllowed = require('../middleware/methodNotAllowed');
const { validateExpense } = require('../models/expenses.model');

const router = express.Router();

router
  .route('/')
  .get(controller.list)
  .post(validate(validateExpense), controller.create)
  .all(methodNotAllowed('GET, POST'));

router
  .route('/:id')
  .get(controller.getOne)
  .put(validate(validateExpense), controller.replace)
  .patch(validate(validateExpense, { partial: true }), controller.patch)
  .delete(controller.remove)
  .all(methodNotAllowed('GET, PUT, PATCH, DELETE'));

module.exports = router;
