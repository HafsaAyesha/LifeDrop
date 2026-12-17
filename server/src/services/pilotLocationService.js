import { config } from '../config/env.js';
import { RequestError } from '../utils/RequestError.js';

export function approvedLocation(city, area) {
  return config.PILOT_LOCATIONS.some((location) => location.city === city && location.areas.includes(area));
}

export function requireApprovedLocation(city, area) {
  if (config.PILOT_LOCATIONS.length === 0) {
    throw new RequestError(503, 'The pilot city and areas have not been configured yet.');
  }
  if (!approvedLocation(city, area)) {
    throw new RequestError(400, 'Select an approved city and area.', [
      { field: 'body.area', message: 'Choose an area listed for the selected pilot city.' },
    ]);
  }
}
