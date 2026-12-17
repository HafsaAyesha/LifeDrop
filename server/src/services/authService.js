import { randomBytes } from 'node:crypto';
import bcrypt from 'bcrypt';
import { User } from '../models/User.js';
import { RequestError } from '../utils/RequestError.js';

const passwordCost = 12;
const missingAccountHash = await bcrypt.hash(randomBytes(32).toString('hex'), passwordCost);

function phoneAlreadyRegistered() {
  return new RequestError(409, 'An account already uses this phone number.');
}

export async function registerUser({ phone, email, password }) {
  if (await User.exists({ phone })) throw phoneAlreadyRegistered();

  const passwordHash = await bcrypt.hash(password, passwordCost);
  try {
    return await User.create({ phone, email, passwordHash });
  } catch (error) {
    if (error.code === 11000 && error.keyPattern?.phone === 1) {
      throw phoneAlreadyRegistered();
    }
    throw error;
  }
}

export async function loginUser({ phone, password }) {
  const user = await User.findOne({ phone }).select('+passwordHash +accessVersion');
  const validPassword = await bcrypt.compare(password, user?.passwordHash ?? missingAccountHash);
  if (!validPassword || user?.status !== 'active') {
    throw new RequestError(401, 'Invalid phone number or password.');
  }
  return user;
}

export function findActiveAccount(id) {
  return User.findOne({ _id: id, status: 'active' });
}

export function serializeAccount(user) {
  const { id, phone, email, roles, status, createdAt, updatedAt } = user;
  return { id, phone, email, roles, status, createdAt, updatedAt };
}
