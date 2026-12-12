import { Types } from 'mongoose';
import { Property } from '../../models/property.js';
import { Review } from '../../models/review.js';
import { User } from '../../models/user.js';
import { AppError } from '../../utils/errors.js';
import { pageMeta } from '../../utils/pagination.js';

async function assertVisible(propertyId: string) {
  if (!(await Property.exists({ _id: propertyId, status: { $ne: 'hidden' } })))
    throw AppError.notFound('Property not found');
}

/** Public list. Only the reviewer's first name leaves the server. */
export async function listReviews(propertyId: string, page: number, limit: number) {
  await assertVisible(propertyId);
  const filter = { property: new Types.ObjectId(propertyId), hidden: false };
  const [rows, [summary]] = await Promise.all([
    Review.find(filter)
      .sort({ createdAt: -1, _id: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    Review.aggregate<{ average: number; count: number }>([
      { $match: filter },
      { $group: { _id: null, average: { $avg: '$rating' }, count: { $sum: 1 } } },
    ]),
  ]);
  const users = await User.find({ _id: { $in: rows.map((r) => r.user) } })
    .select('name')
    .lean();
  const names = new Map(users.map((u) => [String(u._id), u.name.trim().split(/\s+/)[0]]));
  const count = summary?.count ?? 0;
  return {
    data: {
      average: summary ? Math.round(summary.average * 10) / 10 : null,
      count,
      items: rows.map((r) => ({
        id: String(r._id),
        name: names.get(String(r.user)) ?? 'User',
        rating: r.rating,
        comment: r.comment,
        createdAt: r.createdAt,
      })),
    },
    meta: pageMeta(page, limit, count),
  };
}

export async function myReview(userId: string, propertyId: string) {
  const r = await Review.findOne({ user: userId, property: propertyId }).lean();
  return r && { rating: r.rating, comment: r.comment, hidden: r.hidden };
}

export async function saveReview(
  userId: string,
  propertyId: string,
  input: { rating: number; comment: string },
) {
  await assertVisible(propertyId);
  await Review.updateOne({ user: userId, property: propertyId }, { $set: input }, { upsert: true });
  return myReview(userId, propertyId);
}

export async function removeReview(userId: string, propertyId: string) {
  // A hidden review stays, otherwise deleting and reposting would undo the admin's decision.
  await Review.deleteOne({ user: userId, property: propertyId, hidden: false });
  return { deleted: true };
}

export async function listAllReviews(page: number, limit: number) {
  const [rows, total] = await Promise.all([
    Review.find()
      .sort({ createdAt: -1, _id: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    Review.countDocuments(),
  ]);
  const [users, props] = await Promise.all([
    User.find({ _id: { $in: rows.map((r) => r.user) } })
      .select('name email')
      .lean(),
    Property.find({ _id: { $in: rows.map((r) => r.property) } })
      .select('title slug')
      .lean(),
  ]);
  const uMap = new Map(users.map((u) => [String(u._id), u]));
  const pMap = new Map(props.map((p) => [String(p._id), p]));
  return {
    items: rows.map((r) => {
      const u = uMap.get(String(r.user));
      const p = pMap.get(String(r.property));
      return {
        id: String(r._id),
        rating: r.rating,
        comment: r.comment,
        hidden: r.hidden,
        createdAt: r.createdAt,
        user: u && { name: u.name, email: u.email },
        property: p && { title: p.title, slug: p.slug },
      };
    }),
    meta: pageMeta(page, limit, total),
  };
}

export async function setReviewHidden(id: string, hidden: boolean) {
  const r = await Review.findByIdAndUpdate(id, { $set: { hidden } });
  if (!r) throw AppError.notFound('Review not found');
  return { id, hidden };
}

export async function deleteReviewById(id: string) {
  if (!(await Review.findByIdAndDelete(id))) throw AppError.notFound('Review not found');
  return { deleted: true };
}
