import { describe, expect, it } from 'vitest';
import request from 'supertest';
import { app, loginAdmin, makeProperty, signUpAndLogin, useTestDb } from './helpers.js';
import { Review } from '../src/models/review.js';

useTestDb();
const url = (id: unknown) => `/api/v1/properties/${id}/reviews`;

describe('reviews', () => {
  it('requires sign-in to write or delete, but not to read', async () => {
    const p = await makeProperty();
    expect((await request(app).post(url(p._id)).send({ rating: 5 })).status).toBe(401);
    expect((await request(app).delete(url(p._id))).status).toBe(401);
    expect((await request(app).get(`${url(p._id)}/mine`)).status).toBe(401);
    const res = await request(app).get(url(p._id));
    expect(res.status).toBe(200);
    expect(res.body.data).toEqual({ average: null, count: 0, items: [] });
  });

  it('rejects bad input and hidden listings', async () => {
    const { session } = await signUpAndLogin();
    const p = await makeProperty();
    for (const body of [
      {},
      { rating: 0 },
      { rating: 6 },
      { rating: 3.5 },
      { rating: '5' },
      { rating: 5, comment: 'x'.repeat(1001) },
      { rating: 5, hidden: false },
    ])
      expect((await session.post(url(p._id), body)).status).toBe(400);
    const gone = await makeProperty({ status: 'hidden' });
    expect((await session.post(url(gone._id), { rating: 5 })).status).toBe(404);
    expect((await request(app).get(url(gone._id))).status).toBe(404);
    expect(await Review.countDocuments()).toBe(0);
  });

  it('keeps one review per user, averages them and exposes first names only', async () => {
    const a = await signUpAndLogin({ name: 'Asha Verma' });
    const b = await signUpAndLogin({ name: 'Ravi Kumar' });
    const p = await makeProperty();
    await a.session.post(url(p._id), { rating: 2 });
    await a.session.post(url(p._id), { rating: 5, comment: 'Lovely' });
    await b.session.post(url(p._id), { rating: 4 });
    const { data } = (await request(app).get(url(p._id))).body;
    expect(data).toMatchObject({ average: 4.5, count: 2 });
    expect(data.items.map((i: { name: string }) => i.name)).toEqual(['Ravi', 'Asha']);
    expect(JSON.stringify(data)).not.toMatch(/Verma|Kumar|@example|\+91/);
  });

  it('lets only the admin hide a review, and the author cannot undo it', async () => {
    const { session } = await signUpAndLogin();
    const admin = await loginAdmin();
    const p = await makeProperty();
    await session.post(url(p._id), { rating: 1, comment: 'spam' });
    const adminUrl = `/api/v1/admin/reviews/${(await Review.findOne())!._id}`;
    expect((await session.get('/api/v1/admin/reviews')).status).toBe(403);
    expect((await session.patch(adminUrl, { hidden: true })).status).toBe(403);
    expect((await admin.session.patch(adminUrl, { hidden: true })).status).toBe(200);
    await session.del(url(p._id));
    await session.post(url(p._id), { rating: 1, comment: 'spam again' });
    expect((await request(app).get(url(p._id))).body.data.count).toBe(0);
    expect((await session.get(`${url(p._id)}/mine`)).body.data.hidden).toBe(true);
    expect((await admin.session.get('/api/v1/admin/reviews')).body.data).toHaveLength(1);
    expect((await admin.session.del(adminUrl)).status).toBe(200);
    expect(await Review.countDocuments()).toBe(0);
  });

  it('removes reviews with the account or the listing', async () => {
    const a = await signUpAndLogin();
    const b = await signUpAndLogin();
    const admin = await loginAdmin();
    const p = await makeProperty();
    await a.session.post(url(p._id), { rating: 3 });
    await b.session.post(url(p._id), { rating: 3 });
    await a.session.del('/api/v1/me');
    expect(await Review.countDocuments()).toBe(1);
    await admin.session.del(`/api/v1/admin/properties/${p._id}`);
    expect(await Review.countDocuments()).toBe(0);
  });
});
