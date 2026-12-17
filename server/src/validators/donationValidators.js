import { z } from 'zod';
import { donationPlaceMaxLength } from '../models/Donation.js';
import { pageParameter } from './pagination.js';

export const donationInput = z.strictObject({
  donationDate: z.iso.date({ error: 'Enter a valid donation date.' }).refine(
    (value) => !value.startsWith('0000'),
    'Enter a valid donation date.',
  ),
  place: z.string().trim().min(1, 'Enter the place where you donated.')
    .max(donationPlaceMaxLength, 'Use 120 characters or fewer for the place.'),
});

export const donationListQuery = z.strictObject({
  page: pageParameter,
});
