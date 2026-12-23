const mongoose = require('mongoose');
const Application = require('../models/Application');
const { HttpError } = require('../middleware/errorHandler');

const fields = ['company', 'role', 'status', 'location', 'jobLink', 'appliedDate', 'notes'];

function readPayload(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw new HttpError(400, 'Send the application as a JSON object.');
  }

  const payload = {};
  const errors = {};

  for (const field of fields) {
    if (!Object.hasOwn(body, field)) continue;

    if (typeof body[field] !== 'string') {
      errors[field] = 'Use a text value.';
    } else if (field === 'appliedDate' && !body[field].trim()) {
      errors[field] = 'Enter a valid applied date.';
    } else {
      payload[field] = body[field];
    }
  }

  if (Object.keys(errors).length) {
    throw new HttpError(400, 'Check the application fields.', errors);
  }

  return payload;
}

function checkId(id) {
  if (!mongoose.isObjectIdOrHexString(id)) {
    throw new HttpError(400, 'Invalid application ID.');
  }
}

async function listApplications(req, res) {
  const { status, search } = req.query;

  if ((status !== undefined && typeof status !== 'string') ||
      (search !== undefined && typeof search !== 'string')) {
    throw new HttpError(400, 'Send one value per filter.');
  }

  const filter = {};
  if (status !== undefined && status !== 'All') filter.status = status;

  if (search?.trim()) {
    const text = search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const match = new RegExp(text, 'i');
    filter.$or = [{ company: match }, { role: match }];
  }

  const [applications, counts] = await Promise.all([
    Application.find(filter).sort({ appliedDate: -1, _id: -1 }).lean(),
    Application.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
  ]);

  const stats = { total: 0, Applied: 0, Interviewing: 0, Offer: 0, Rejected: 0 };
  for (const { _id: statusName, count } of counts) {
    stats.total += count;
    if (statusName !== 'total' && Object.hasOwn(stats, statusName)) stats[statusName] = count;
  }

  res.json({ applications, stats });
}

async function createApplication(req, res) {
  const application = await Application.create(readPayload(req.body));
  res.status(201).json(application);
}

async function updateApplication(req, res) {
  const { id } = req.params;
  checkId(id);

  const payload = readPayload(req.body);
  if (!Object.keys(payload).length) {
    throw new HttpError(400, 'Provide at least one application field to update.');
  }

  const application = await Application.findByIdAndUpdate(id, { $set: payload }, {
    returnDocument: 'after',
    runValidators: true,
  });

  if (!application) throw new HttpError(404, 'Application not found.');
  res.json(application);
}

async function deleteApplication(req, res) {
  const { id } = req.params;
  checkId(id);

  const application = await Application.findByIdAndDelete(id);
  if (!application) throw new HttpError(404, 'Application not found.');
  res.json({ message: 'Application deleted.' });
}

module.exports = { listApplications, createApplication, updateApplication, deleteApplication };
