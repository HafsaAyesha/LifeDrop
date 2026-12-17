import { Donation } from '../models/Donation.js';
import { RequestError } from '../utils/RequestError.js';
import { findOwnProfile } from './donorProfileService.js';

const pageSize = 20;
const pakistanCalendar = new Intl.DateTimeFormat('en-PK', {
  timeZone: 'Asia/Karachi',
  calendar: 'iso8601',
  numberingSystem: 'latn',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

export function pakistanDateOnly(now = new Date()) {
  const parts = Object.fromEntries(pakistanCalendar.formatToParts(now).map(({ type, value }) => [type, value]));
  return `${parts.year.padStart(4, '0')}-${parts.month}-${parts.day}`;
}

async function requireOwnDonorProfile(userId) {
  const profile = await findOwnProfile(userId);
  if (!profile) throw new RequestError(404, 'Create your donor profile before logging or viewing donations.');
  return profile;
}

function serializeDonation(record) {
  return {
    id: record.id,
    donationDate: record.donationDate.toISOString().slice(0, 10),
    place: record.place,
    confirmationStatus: record.confirmationStatus,
  };
}

export async function recordOwnDonation(userId, { donationDate, place }) {
  const profile = await requireOwnDonorProfile(userId);
  if (donationDate > pakistanDateOnly()) {
    const message = 'Donation date cannot be in the future.';
    throw new RequestError(400, message, [{ field: 'body.donationDate', message }]);
  }

  const donation = await Donation.create({
    donorId: profile._id,
    // UTC midnight preserves the submitted calendar date without adding a time of day.
    donationDate: new Date(`${donationDate}T00:00:00.000Z`),
    place,
  });
  return serializeDonation(donation);
}

export async function listOwnDonations(userId, page) {
  const profile = await requireOwnDonorProfile(userId);
  const records = await Donation.find({ donorId: profile._id })
    .sort({ donationDate: -1, _id: -1 })
    .skip((page - 1) * pageSize)
    .limit(pageSize + 1);
  return { donations: records.slice(0, pageSize).map(serializeDonation), hasMore: records.length > pageSize };
}
