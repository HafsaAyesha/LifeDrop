import { z } from 'zod';
import { bloodGroups, locationName } from '../config/donorOptions.js';
import { config } from '../config/env.js';
import { pageLimitParameter, pageParameter } from './pagination.js';

export const donorSearchQuery = z.strictObject({
  bloodGroup: z.string().trim().toUpperCase().pipe(z.enum(bloodGroups)).optional(),
  city: locationName.optional(),
  area: locationName.optional(),
  page: pageParameter,
  limit: pageLimitParameter,
}).superRefine(({ city, area }, context) => {
  if (!city && !area) return;

  const location = city ? config.PILOT_LOCATIONS.find((entry) => entry.city === city) : config.PILOT_LOCATIONS[0];
  if (city && !location) {
    context.addIssue({ code: 'custom', path: ['city'], message: 'Select the approved pilot city.' });
    return;
  }
  if (area && !location?.areas.includes(area)) {
    context.addIssue({ code: 'custom', path: ['area'], message: 'Select an area from the approved pilot city.' });
  }
});
