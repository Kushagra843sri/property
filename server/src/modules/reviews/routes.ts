import { Router } from 'express';
import { z } from 'zod';
import { requireAuth } from '../../middleware/auth.js';
import { reviewLimiter } from '../../middleware/rateLimit.js';
import { validate } from '../../middleware/validate.js';
import { paginationShape } from '../../utils/pagination.js';
import { objectId } from '../../utils/zod.js';
import * as service from './service.js';

const params = z.object({ id: objectId }).strict();
const query = z.object(paginationShape).strict();
const body = z
  .object({
    rating: z.number().int().min(1).max(5),
    comment: z.string().trim().max(1000).default(''),
  })
  .strict();
const idOf = (req: { validated: { params?: unknown } }) =>
  (req.validated.params as { id: string }).id;

// Mounted at /properties
export const reviewsRouter = Router();

reviewsRouter.get('/:id/reviews', validate({ params, query }), async (req, res) => {
  const { page, limit } = req.validated.query as z.infer<typeof query>;
  res.json(await service.listReviews(idOf(req), page, limit));
});

reviewsRouter.get('/:id/reviews/mine', requireAuth, validate({ params }), async (req, res) => {
  res.json({ data: await service.myReview(req.auth!.userId, idOf(req)) });
});

reviewsRouter.post(
  '/:id/reviews',
  requireAuth,
  reviewLimiter,
  validate({ params, body }),
  async (req, res) => {
    const input = req.validated.body as z.infer<typeof body>;
    res.json({ data: await service.saveReview(req.auth!.userId, idOf(req), input) });
  },
);

reviewsRouter.delete(
  '/:id/reviews',
  requireAuth,
  reviewLimiter,
  validate({ params }),
  async (req, res) => {
    res.json({ data: await service.removeReview(req.auth!.userId, idOf(req)) });
  },
);
