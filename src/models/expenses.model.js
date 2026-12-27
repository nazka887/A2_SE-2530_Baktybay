const fs = require('fs/promises');
const path = require('path');
const crypto = require('crypto');

const DATA_FILE = path.join(__dirname, '..', '..', 'data', 'expenses.json');
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

const isNonEmptyString = (value) => typeof value === 'string' && value.trim() !== '';

function isValidDate(value) {
  if (typeof value !== 'string' || !DATE_PATTERN.test(value)) {
    return false;
  }
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

const FIELD_RULES = {
  description: {
    isValid: isNonEmptyString,
    message: 'description must be a non-empty string',
  },
  amount: {
    isValid: (value) => Number.isFinite(value) && value > 0,
    message: 'amount must be a number greater than 0',
  },
  category: {
    isValid: isNonEmptyString,
    message: 'category must be a non-empty string',
  },
  date: {
    isValid: isValidDate,
    message: 'date must be a valid date in YYYY-MM-DD format',
  },
};

function validateExpense(body, { partial = false } = {}) {
  if (body === null || typeof body !== 'object' || Array.isArray(body)) {
    return { errors: ['Request body must be a JSON object'], data: {} };
  }
  const errors = [];
  const data = {};

  for (const [field, rule] of Object.entries(FIELD_RULES)) {
    if (!Object.hasOwn(body, field)) {
      if (!partial) {
        errors.push(`${field} is required`);
      }
    } else if (!rule.isValid(body[field])) {
      errors.push(rule.message);
    } else {
      const value = body[field];
      data[field] = typeof value === 'string' ? value.trim() : value;
    }
  }

  return { errors, data };
}

async function readAll() {
  try {
    return JSON.parse(await fs.readFile(DATA_FILE, 'utf8'));
  } catch (error) {
    if (error.code === 'ENOENT') {
      return [];
    }
    throw error;
  }
}

async function writeAll(records) {
  await fs.mkdir(path.dirname(DATA_FILE), { recursive: true });
  const tempFile = `${DATA_FILE}.tmp`;
  await fs.writeFile(tempFile, `${JSON.stringify(records, null, 2)}\n`);
  await fs.rename(tempFile, DATA_FILE);
}

// Writes run one at a time so parallel requests do not overwrite each other.
let queue = Promise.resolve();

function withLock(task) {
  const run = queue.then(task);
  queue = run.catch(() => {});
  return run;
}

async function findAll(category) {
  const records = await readAll();
  if (category === undefined) {
    return records;
  }
  const wanted = category.toLowerCase();
  return records.filter((record) => record.category.toLowerCase() === wanted);
}

async function findById(id) {
  const records = await readAll();
  return records.find((record) => record.id === id);
}

function create(data) {
  return withLock(async () => {
    const records = await readAll();
    const now = new Date().toISOString();
    const expense = { id: crypto.randomUUID(), ...data, createdAt: now, updatedAt: now };
    records.push(expense);
    await writeAll(records);
    return expense;
  });
}

// PUT passes every field, PATCH only the sent ones, so one merge serves both.
function update(id, data) {
  return withLock(async () => {
    const records = await readAll();
    const index = records.findIndex((record) => record.id === id);
    if (index === -1) {
      return undefined;
    }
    records[index] = { ...records[index], ...data, updatedAt: new Date().toISOString() };
    await writeAll(records);
    return records[index];
  });
}

function remove(id) {
  return withLock(async () => {
    const records = await readAll();
    const remaining = records.filter((record) => record.id !== id);
    if (remaining.length === records.length) {
      return false;
    }
    await writeAll(remaining);
    return true;
  });
}

module.exports = { validateExpense, findAll, findById, create, update, remove };
