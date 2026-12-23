const mongoose = require('mongoose');

function isJobLink(value) {
  if (!value) return true;
  if (!/^https?:\/\//i.test(value)) return false;

  try {
    return Boolean(new URL(value).hostname);
  } catch {
    return false;
  }
}

const applicationSchema = new mongoose.Schema(
  {
    company: {
      type: String,
      required: [true, 'Enter a company.'],
      trim: true,
    },
    role: {
      type: String,
      required: [true, 'Enter a role.'],
      trim: true,
    },
    status: {
      type: String,
      enum: {
        values: ['Applied', 'Interviewing', 'Offer', 'Rejected'],
        message: 'Select a valid status.',
      },
      required: true,
      default: 'Applied',
    },
    location: { type: String, trim: true },
    jobLink: {
      type: String,
      trim: true,
      validate: [isJobLink, 'Enter a valid URL starting with http:// or https://.'],
    },
    appliedDate: {
      type: Date,
      default: Date.now,
      cast: 'Enter a valid applied date.',
    },
    notes: { type: String, maxlength: [500, 'Keep notes to 500 characters or fewer.'] },
  },
  { timestamps: true },
);

module.exports = mongoose.model('Application', applicationSchema);
