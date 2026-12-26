'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Flame, MapPin, Calendar, Users, Utensils, ArrowRight } from 'lucide-react';
import type { PotluckCategory, RsvpStatus } from '@/lib/airtable';

const STATUS_OPTIONS: { value: RsvpStatus; label: string; sub: string }[] = [
  { value: 'Going', label: 'Going', sub: "Wouldn't miss it" },
  { value: 'Maybe', label: 'Maybe', sub: 'Hope to make it' },
  { value: "Can't Make It", label: "Can't Make It", sub: 'Next year!' },
];

const CATEGORY_OPTIONS: PotluckCategory[] = [
  'Side Dish',
  'Dessert',
  'Drinks',
  'Other',
];

export default function RsvpPage() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<RsvpStatus>('Going');
  const [guestCount, setGuestCount] = useState(1);
  const [category, setCategory] = useState<PotluckCategory>('Side Dish');
  const [bringing, setBringing] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isAttending = status !== "Can't Make It";

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!name.trim()) {
      setError('Please enter your name.');
      return;
    }

    if (!email.trim()) {
      setError('Please enter your email address.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/rsvp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          status,
          guestCount: isAttending ? guestCount : 0,
          category: isAttending ? category : undefined,
          bringing: isAttending ? bringing.trim() : '',
          notes: notes.trim(),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Something went wrong. Please try again.');
      }

      const params = new URLSearchParams({
        name: name.trim(),
        status,
      });
      router.push(`/list?${params.toString()}`);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to submit RSVP.'
      );
      setSubmitting(false);
    }
  }

  return (
    <main className="mx-auto max-w-xl px-4 py-8 sm:py-12">
      {/* Warm Bonfire Header */}
      <header className="mb-8 rounded-3xl border border-amber-500/25 bg-gradient-to-b from-[#2a1b12] to-[#1d140f] p-6 shadow-2xl sm:p-8">
        <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-amber-400/30 bg-amber-500/15 px-3.5 py-1.5 text-sm font-semibold text-amber-300">
          <Flame className="h-4 w-4 text-amber-400" />
          A Usually Annual Tradition
        </div>

        <h1 className="text-3xl font-extrabold tracking-tight text-amber-50 sm:text-4xl">
          Fire at the Farm
        </h1>

        <div className="mt-5 space-y-2.5 text-base text-amber-100/90 sm:text-lg">
          <div className="flex items-start gap-3">
            <Calendar className="mt-1 h-5 w-5 shrink-0 text-amber-400" />
            <span>
              <strong>Thursday, December 31, 2026</strong>
              <br />
              Fire lights at 5:30 PM ET
            </span>
          </div>
          <div className="flex items-start gap-3">
            <MapPin className="mt-1 h-5 w-5 shrink-0 text-amber-400" />
            <span>
              The Lockett&apos;s, Buttermilk Farms
              <br />
              7000 Buttermilk Rd., Lenoir City, TN
            </span>
          </div>
        </div>

        <p className="mt-5 rounded-2xl border border-amber-500/20 bg-black/25 px-4 py-3 text-base font-medium text-amber-200">
          We&apos;ll have hot dogs, buns, condiments, and S&apos;mores! You
          bring a side dish, dessert, or drinks.
        </p>

        <div className="mt-4">
          <Link
            href="/list"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-amber-300 underline decoration-amber-400/50 underline-offset-4 hover:text-amber-200"
          >
            See who&apos;s coming &amp; what&apos;s on the menu
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </header>

      {/* RSVP & Potluck Form */}
      <form
        onSubmit={handleSubmit}
        className="space-y-6 rounded-3xl border border-amber-500/20 bg-[#221711] p-6 shadow-xl sm:p-8"
      >
        <h2 className="text-2xl font-bold text-amber-50">RSVP &amp; Potluck</h2>

        {error && (
          <div
            role="alert"
            className="rounded-2xl border border-red-400/40 bg-red-950/60 px-4 py-3 text-base font-medium text-red-200"
          >
            {error}
          </div>
        )}

        {/* Name */}
        <div>
          <label
            htmlFor="name"
            className="mb-2 block text-base font-semibold text-amber-100"
          >
            Your Name *
          </label>
          <input
            id="name"
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g., The Smith Family"
            className="w-full rounded-2xl border border-amber-500/30 bg-[#140e0b] px-4 py-4 text-lg text-amber-50 placeholder:text-amber-200/40 focus:border-amber-400 focus:outline-none focus:ring-2 focus:ring-amber-400/30"
          />
        </div>

        {/* Email */}
        <div>
          <label
            htmlFor="email"
            className="mb-2 block text-base font-semibold text-amber-100"
          >
            Email Address *
          </label>
          <input
            id="email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="w-full rounded-2xl border border-amber-500/30 bg-[#140e0b] px-4 py-4 text-lg text-amber-50 placeholder:text-amber-200/40 focus:border-amber-400 focus:outline-none focus:ring-2 focus:ring-amber-400/30"
          />
          <p className="mt-1.5 text-xs text-amber-200/60">
            For your confirmation email only — never shown publicly.
          </p>
        </div>

        {/* RSVP Status */}
        <div>
          <span className="mb-2 block text-base font-semibold text-amber-100">
            Will you be there? *
          </span>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {STATUS_OPTIONS.map((opt) => {
              const active = status === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setStatus(opt.value)}
                  className={`rounded-2xl border px-4 py-4 text-left transition ${
                    active
                      ? 'border-amber-400 bg-amber-500/20 text-amber-50 shadow-md'
                      : 'border-amber-500/20 bg-[#140e0b] text-amber-100/80 hover:border-amber-500/40'
                  }`}
                >
                  <div className="text-lg font-bold">{opt.label}</div>
                  <div className="text-xs text-amber-200/70">{opt.sub}</div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Guest Count & Potluck fields */}
        {isAttending && (
          <>
            <div>
              <label className="mb-2 flex items-center gap-2 text-base font-semibold text-amber-100">
                <Users className="h-5 w-5 text-amber-400" />
                Total in Your Party
              </label>
              <div className="flex items-center gap-4">
                <button
                  type="button"
                  onClick={() => setGuestCount((c) => Math.max(1, c - 1))}
                  aria-label="Decrease guest count"
                  className="flex h-14 w-14 items-center justify-center rounded-2xl border border-amber-500/30 bg-[#140e0b] text-2xl font-bold text-amber-200 active:scale-95"
                >
                  −
                </button>
                <span className="min-w-[3rem] text-center text-2xl font-extrabold text-amber-50">
                  {guestCount}
                </span>
                <button
                  type="button"
                  onClick={() => setGuestCount((c) => Math.min(20, c + 1))}
                  aria-label="Increase guest count"
                  className="flex h-14 w-14 items-center justify-center rounded-2xl border border-amber-500/30 bg-[#140e0b] text-2xl font-bold text-amber-200 active:scale-95"
                >
                  +
                </button>
              </div>
            </div>

            <div>
              <span className="mb-2 flex items-center gap-2 text-base font-semibold text-amber-100">
                <Utensils className="h-5 w-5 text-amber-400" />
                Potluck Category
              </span>
              <div className="grid grid-cols-2 gap-3">
                {CATEGORY_OPTIONS.map((cat) => {
                  const active = category === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setCategory(cat)}
                      className={`rounded-2xl border px-4 py-3.5 text-base font-semibold transition ${
                        active
                          ? 'border-amber-400 bg-amber-500/20 text-amber-50'
                          : 'border-amber-500/20 bg-[#140e0b] text-amber-100/80 hover:border-amber-500/40'
                      }`}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label
                htmlFor="bringing"
                className="mb-2 block text-base font-semibold text-amber-100"
              >
                What You&apos;re Bringing
              </label>
              <input
                id="bringing"
                type="text"
                value={bringing}
                onChange={(e) => setBringing(e.target.value)}
                placeholder="e.g., Baked beans, apple pie, sweet tea..."
                className="w-full rounded-2xl border border-amber-500/30 bg-[#140e0b] px-4 py-4 text-lg text-amber-50 placeholder:text-amber-200/40 focus:border-amber-400 focus:outline-none focus:ring-2 focus:ring-amber-400/30"
              />
            </div>
          </>
        )}

        {/* Notes */}
        <div>
          <label
            htmlFor="notes"
            className="mb-2 block text-base font-semibold text-amber-100"
          >
            Notes (optional)
          </label>
          <textarea
            id="notes"
            rows={3}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Allergies, arrival time, or anything else..."
            className="w-full rounded-2xl border border-amber-500/30 bg-[#140e0b] px-4 py-3.5 text-lg text-amber-50 placeholder:text-amber-200/40 focus:border-amber-400 focus:outline-none focus:ring-2 focus:ring-amber-400/30"
          />
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-2xl bg-gradient-to-r from-amber-500 to-orange-600 px-6 py-4 text-xl font-extrabold text-[#17110d] shadow-lg transition hover:from-amber-400 hover:to-orange-500 active:scale-[0.99] disabled:opacity-60"
        >
          {submitting ? 'Saving RSVP...' : 'Submit RSVP'}
        </button>
      </form>
    </main>
  );
}
