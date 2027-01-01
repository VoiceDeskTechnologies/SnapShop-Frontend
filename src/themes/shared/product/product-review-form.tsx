'use client';

import { useState, type FormEvent } from 'react';

export function ProductReviewForm({ slug, handle }: { slug: string; handle: string }) {
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending || sent) return;
    const fields = new FormData(event.currentTarget);
    setPending(true);
    setMessage('');
    try {
      const response = await fetch('/api/storefront/' + encodeURIComponent(slug) + '/products/' + encodeURIComponent(handle) + '/reviews', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ email: fields.get('email'), title: fields.get('title'), body: fields.get('body'), rating: Number(fields.get('rating')) }),
      });
      if (response.ok) {
        setOpen(false);
        setSent(true);
        setMessage('Your review was submitted for moderation.');
      } else {
        setMessage(response.status === 429 ? 'Too many reviews were submitted. Try again later.' : 'The review could not be submitted. Check the fields and try again.');
      }
    } catch {
      setMessage('The review could not be submitted. Try again.');
    } finally {
      setPending(false);
    }
  }

  const field = 'mt-1 block w-full rounded border border-current/25 bg-white px-2 py-1.5 text-sm text-stone-900';
  return <div className="col-span-full">
    {!sent && <button type="button" aria-expanded={open} onClick={() => setOpen(value => !value)} className="rounded-lg border border-current/30 px-3 py-2 text-sm">{open ? 'Close review form' : 'Write a review'}</button>}
    {open && <form className="mt-3 grid max-w-xl gap-3 text-sm" onSubmit={submit}>
      <label>Rating<select name="rating" className={field} defaultValue={5}>{[5, 4, 3, 2, 1].map(rating => <option key={rating} value={rating}>{rating} / 5</option>)}</select></label>
      <label>Email address<input type="email" name="email" autoComplete="email" required maxLength={254} className={field}/></label>
      <label>Review title<input name="title" required minLength={3} maxLength={100} className={field}/></label>
      <label>Review<textarea name="body" required minLength={10} maxLength={3000} rows={4} className={field}/></label>
      <button disabled={pending} type="submit" className="w-fit rounded-lg border border-current/40 px-4 py-2">{pending ? 'Submitting…' : 'Submit review'}</button>
    </form>}
    {message && <p role="status" className="mt-2 text-sm">{message}</p>}
  </div>;
}
