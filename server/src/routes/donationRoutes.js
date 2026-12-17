import { Router } from 'express';
import { z } from 'zod';
import { createDonation, listDonations } from '../controllers/donationController.js';
import { authenticate } from '../middleware/authenticate.js';
import { authorize } from '../middleware/authorize.js';
import { validate } from '../middleware/validate.js';
import { donationInput, donationListQuery } from '../validators/donationValidators.js';

export const donationRoutes = Router();
const empty = z.strictObject({});

donationRoutes.route('/me')
  .all(authenticate, authorize('donor'))
  .get(validate({ params: empty, query: donationListQuery, body: empty.optional() }), listDonations)
  .post(validate({ params: empty, query: empty, body: donationInput }), createDonation);
