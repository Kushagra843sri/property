'use client';

import Link from 'next/link';
import { useState } from 'react';
import { toast } from 'sonner';
import { PageHeader, Pager, State, Table, Td, Th, fmtDate } from '@/components/admin/parts';
import { Button } from '@/components/ui/Button';
import { ApiError, api } from '@/lib/api';
import { useApi } from '@/lib/useApi';

interface AdminReview {
  id: string;
  rating: number;
  comment: string;
  hidden: boolean;
  createdAt: string;
  user?: { name: string; email: string };
  property?: { title: string; slug: string };
}

export default function ReviewsAdmin() {
  const [page, setPage] = useState(1);
  const { data, meta, loading, error, reload } = useApi<AdminReview[]>('/admin/reviews', {
    page,
    limit: 15,
  });

  async function change(id: string, method: 'PATCH' | 'DELETE', body?: unknown) {
    try {
      await api(`/admin/reviews/${id}`, { method, body });
      toast.success('Updated.');
      reload();
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : 'Could not save.');
    }
  }

  return (
    <>
      <PageHeader title="Reviews" />
      <State
        loading={loading}
        error={error}
        empty={data?.length === 0}
        emptyText="No reviews yet."
        onRetry={reload}
      >
        <Table caption="Reviews">
          <thead>
            <tr>
              <Th>Listing</Th>
              <Th>Review</Th>
              <Th>When</Th>
              <Th>Actions</Th>
            </tr>
          </thead>
          <tbody>
            {data?.map((r) => (
              <tr key={r.id}>
                <Td>
                  {r.property && (
                    <Link href={`/listings/${r.property.slug}`} className="hover:underline">
                      {r.property.title}
                    </Link>
                  )}
                </Td>
                <Td className="max-w-[28rem] whitespace-pre-line break-words">
                  <span className="font-medium">
                    {r.rating}/5 · {r.user?.name}
                  </span>
                  {r.hidden && <span className="text-warn"> (hidden)</span>}
                  <br />
                  <span className="text-sm text-muted">{r.user?.email}</span>
                  {r.comment && <p className="mt-1">{r.comment}</p>}
                </Td>
                <Td>{fmtDate(r.createdAt)}</Td>
                <Td>
                  <div className="flex gap-2">
                    <Button
                      variant="secondary"
                      onClick={() => change(r.id, 'PATCH', { hidden: !r.hidden })}
                    >
                      {r.hidden ? 'Show' : 'Hide'}
                    </Button>
                    <Button
                      variant="ghost"
                      onClick={() => {
                        if (window.confirm('Delete this review for good?'))
                          void change(r.id, 'DELETE');
                      }}
                    >
                      Delete
                    </Button>
                  </div>
                </Td>
              </tr>
            ))}
          </tbody>
        </Table>
        <Pager meta={meta} onPage={setPage} />
      </State>
    </>
  );
}
