'use client';

import { useState, type FormEvent } from 'react';
import { Star } from 'lucide-react';
import { toast } from 'sonner';
import { Pager, State } from '@/components/admin/parts';
import { useAuth } from '@/components/auth/AuthProvider';
import { Button } from '@/components/ui/Button';
import { Field, Textarea } from '@/components/ui/Field';
import { ApiError, api } from '@/lib/api';
import { useApi } from '@/lib/useApi';
import { fieldErrors, reviewSchema, type FieldErrors } from '@/lib/validation';

interface Summary {
  average: number | null;
  count: number;
  items: { id: string; name: string; rating: number; comment: string; createdAt: string }[];
}
interface Mine {
  rating: number;
  comment: string;
  hidden: boolean;
}

const STARS = [1, 2, 3, 4, 5];
const starClass = (on: boolean) => (on ? 'fill-current text-gold' : 'text-line-strong');

function Stars({ value }: { value: number }) {
  return (
    <span role="img" aria-label={`${value} out of 5`} className="inline-flex gap-0.5">
      {STARS.map((n) => (
        <Star key={n} size={16} aria-hidden className={starClass(n <= Math.round(value))} />
      ))}
    </span>
  );
}

function ReviewForm({
  url,
  mine,
  onChange,
}: {
  url: string;
  mine: Mine | null;
  onChange: () => void;
}) {
  const [rating, setRating] = useState(mine?.rating ?? 0);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [busy, setBusy] = useState(false);

  async function send(method: 'POST' | 'DELETE', body?: unknown) {
    setBusy(true);
    setErrors({});
    try {
      await api(url, { method, body });
      toast.success(method === 'POST' ? 'Review saved.' : 'Review removed.');
      onChange();
    } catch (err) {
      setErrors({ _: err instanceof ApiError ? err.message : 'Could not save. Please try again.' });
    } finally {
      setBusy(false);
    }
  }

  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    const parsed = reviewSchema.safeParse({
      rating,
      comment: String(new FormData(e.currentTarget).get('comment')),
    });
    if (!parsed.success) return setErrors(fieldErrors(parsed.error));
    void send('POST', parsed.data);
  }

  return (
    <form onSubmit={submit} noValidate className="mt-5 flex max-w-[var(--measure)] flex-col gap-4">
      {mine?.hidden && (
        <p className="rounded-md bg-warn-bg px-3 py-2 text-warn">
          Your review is not shown on the website.
        </p>
      )}
      <fieldset>
        <legend className="text-sm font-medium">Your rating</legend>
        <div className="flex">
          {STARS.map((n) => (
            <label
              key={n}
              className="grid size-11 cursor-pointer place-items-center rounded-md has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-forest"
            >
              <input
                type="radio"
                name="rating"
                value={n}
                checked={rating === n}
                onChange={() => setRating(n)}
                className="sr-only"
              />
              <span className="sr-only">
                {n} {n === 1 ? 'star' : 'stars'}
              </span>
              <Star size={26} aria-hidden className={starClass(n <= rating)} />
            </label>
          ))}
        </div>
        {errors.rating && (
          <p role="alert" className="text-sm text-error">
            {errors.rating}
          </p>
        )}
      </fieldset>
      <Field label="Your feedback (optional)" error={errors.comment}>
        {(a) => (
          <Textarea {...a} name="comment" maxLength={1000} defaultValue={mine?.comment ?? ''} />
        )}
      </Field>
      <p className="text-sm text-muted">Your review is public and shows your first name.</p>
      {errors._ && (
        <p role="alert" className="text-sm text-error">
          {errors._}
        </p>
      )}
      <div className="flex flex-wrap gap-3">
        <Button type="submit" loading={busy}>
          {mine ? 'Update review' : 'Post review'}
        </Button>
        {mine && !mine.hidden && (
          <Button variant="ghost" disabled={busy} onClick={() => void send('DELETE')}>
            Remove my review
          </Button>
        )}
      </div>
    </form>
  );
}

function MyReview({ url, onChange }: { url: string; onChange: () => void }) {
  const { data, loading, error, reload } = useApi<Mine | null>(`${url}/mine`);
  return (
    <State loading={loading} error={error} empty={false} emptyText="" onRetry={reload}>
      <ReviewForm
        url={url}
        mine={data ?? null}
        onChange={() => {
          reload();
          onChange();
        }}
      />
    </State>
  );
}

export function Reviews({ propertyId }: { propertyId: string }) {
  const { user, ready, openAuth } = useAuth();
  const [page, setPage] = useState(1);
  const url = `/properties/${propertyId}/reviews`;
  const { data, meta, loading, error, reload } = useApi<Summary>(url, { page, limit: 5 });

  return (
    <section aria-labelledby="reviews" className="mt-10">
      <h2 id="reviews" className="mb-3 text-[length:var(--text-xl)]">
        Reviews
      </h2>
      <State
        loading={loading}
        error={error}
        empty={data?.count === 0}
        emptyText="No reviews yet. Be the first to review this property."
        onRetry={reload}
      >
        {data && data.average !== null && (
          <p className="flex flex-wrap items-center gap-2">
            <span className="font-display text-3xl">{data.average}</span>
            <Stars value={data.average} />
            <span className="text-muted">
              {data.count} {data.count === 1 ? 'review' : 'reviews'}
            </span>
          </p>
        )}
        <ul className="mt-3">
          {data?.items.map((r) => (
            <li key={r.id} className="border-t border-line py-4">
              <p className="flex flex-wrap items-center gap-x-3">
                <span className="break-all font-medium">{r.name}</span>
                <Stars value={r.rating} />
                <span className="text-sm text-muted">
                  {new Date(r.createdAt).toLocaleDateString('en-IN', { dateStyle: 'medium' })}
                </span>
              </p>
              {r.comment && (
                <p className="mt-1 max-w-[var(--measure)] whitespace-pre-line break-words">
                  {r.comment}
                </p>
              )}
            </li>
          ))}
        </ul>
        <Pager meta={meta} onPage={setPage} />
      </State>

      {ready &&
        (user ? (
          <MyReview
            key={user.id}
            url={url}
            onChange={() => {
              setPage(1);
              reload();
            }}
          />
        ) : (
          <Button variant="secondary" className="mt-4" onClick={() => openAuth({ mode: 'signup' })}>
            Sign in to write a review
          </Button>
        ))}
    </section>
  );
}
