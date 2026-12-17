import mongoose from 'mongoose';
import { normalizePhone } from '../utils/normalizePhone.js';

function removePasswordHash(_document, result) {
  delete result.passwordHash;
  return result;
}

export const userRoles = ['donor', 'requester', 'admin'];
export const accountStatuses = ['active', 'suspended'];

const userSchema = new mongoose.Schema({
  phone: { type: String, required: true, unique: true, set: normalizePhone },
  email: { type: String, trim: true, lowercase: true, default: undefined },
  passwordHash: {
    type: String,
    required: true,
    select: false,
    match: /^\$2[ab]\$\d{2}\$[./A-Za-z0-9]{53}$/,
  },
  roles: {
    type: [{ type: String, enum: userRoles }],
    default: () => ['requester'],
  },
  accessVersion: { type: Number, default: 0, select: false },
  lastSuspensionReason: { type: String, maxlength: 240, select: false },
  statusAuditId: { type: mongoose.Schema.Types.ObjectId, ref: 'AuditLog', select: false },
  status: {
    type: String,
    enum: accountStatuses,
    required: true,
    default: 'active',
  },
}, {
  autoCreate: false,
  autoIndex: false,
  timestamps: true,
  toJSON: { transform: removePasswordHash },
  toObject: { transform: removePasswordHash },
});

export const User = mongoose.model('User', userSchema);
