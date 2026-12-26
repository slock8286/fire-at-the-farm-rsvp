'use client';

import { Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import {
  CalendarPlus,
  CheckCircle2,
  Flame,
  MapPin,
  Plus,
  Users,
  Utensils,
} from 'lucide-react';
import type { PotluckCategory, RsvpRecord } from '@/lib/airtable';

const CATEGORIES: PotluckCategory[] = [
  'Side Dish',
  'Dessert',
  'Drinks',
  'Other',
];

const GOOGLE_CALENDAR_URL =
  'https://calendar.google.com/calendar/render?' +
  new URLSearchParams({
    action: 'TEMPLATE',
    text: '25th Annual Fire at the Farm',
    dates: '20261231T173000/20261231T203000',
    ctz: 'America/New_York',
    location: "The Lockett's, Buttermilk Farms, 7000 Buttermilk Rd., Lenoir City, TN",
    details:
      "We'll have hot dogs, buns, condiments. You bring a side dish or dessert.",
  }).toString();

function downloadIcs() {
  const icsContent = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Fire at the Farm//RSVP App//EN',
    'BEGIN:VEVENT',
    'UID:fire-at-the-farm-2026@buttermilkfarms',
    'DTSTAMP:20261225T000000Z',
    'DTSTART;TZID=America/New_York:20261231T173000',
    'DTEND;TZID=America/New_York:20261231T203000',
    'SUMMARY:25th Annual Fire at the Farm',
    "LOCATION:The Lockett's, Buttermilk Farms, 7000 Buttermilk Rd., Lenoir City, TN",
    "DESCRIPTION:We'll have hot dogs, buns, condiments. You bring a side dish or dessert.",
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');

  const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'fire-at-the-farm-2026.ics';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

interface SummaryData {
  goingPeople: number;
  maybePeople: number;
  goingParties: number;
  maybeParties: number;
}

function ListContent() {
  const searchParams = useSearchParams();
  const submittedName = searchParams.get('name');

  const [records, setRecords] = useState<RsvpRecord[]>([]);
  const [summary, setSummary] = useState<SummaryData>({
    goingPeople: 0,
    maybePeople: 0,
    goingParties: 0,
    maybeParties: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch('/api/rsvp', { cache: 'no-store' });
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || 'Failed to load RSVPs');
        }
        setRecords(data.records || []);
        setSummary(
          data.summary || {
            goingPeople: 0,
            maybePeople: 0,
            goingParties: 0,
            maybeParties: 0,
          }
        );
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load RSVPs');
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const goingList = records.filter((r) => r.status === 'Going');
  const maybeList = records.filter((r) => r.status === 'Maybe');

  return (
    <main className="mx-auto max-w-2xl px-4 py-8 sm:py-12">
      {/* Confirmation Banner */}
      {submittedName && (
        <section className="mb-6 rounded-3xl border border-emerald-400/35 bg-emerald-950/50 p-6 shadow-xl">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="mt-0.5 h-7 w-7 shrink-0 text-emerald-400" />
            <div>
              <h1 className="text-2xl font-extrabold text-emerald-50 sm:text-3xl">
                Thanks for RSVPing, {submittedName}!
              </h1>
              <p className="mt-2 text-base text-emerald-100/90">
                <strong>Thursday, Dec 31, 2026 • 5:30 PM ET</strong>
                <br />
                7000 Buttermilk Rd., Lenoir City, TN
              </p>
            </div>
          </div>
        </section>
      )}

      {/* Header & Calendar Actions */}
      <header className="mb-6 rounded-3xl border border-amber-500/25 bg-[#221711] p-6 shadow-xl">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 text-sm font-semibold text-amber-300">
              <Flame className="h-4 w-4 text-amber-400" />
              25th Annual Fire at the Farm
            </div>
            <h2 className="mt-1 text-2xl font-extrabold text-amber-50 sm:text-3xl">
              Guest List &amp; Potluck
            </h2>
            <p className="mt-1 flex items-center gap-1.5 text-sm text-amber-200/80">
              <MapPin className="h-4 w-4 text-amber-400" />
              Dec 31, 2026 at 5:30 PM ET • 7000 Buttermilk Rd.
            </p>
          </div>

          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-600 px-5 py-3 text-base font-bold text-[#17110d] shadow-md transition hover:from-amber-400 hover:to-orange-500"
          >
            <Plus className="h-5 w-5" />
            Add Guest / Dish
          </Link>
        </div>

        {/* Add to Calendar Buttons */}
        <div className="mt-5 flex flex-wrap gap-3 border-t border-amber-500/15 pt-5">
          <button
            type="button"
            onClick={downloadIcs}
            className="inline-flex items-center gap-2 rounded-xl border border-amber-500/30 bg-[#140e0b] px-4 py-2.5 text-sm font-semibold text-amber-100 hover:border-amber-400"
          >
            <CalendarPlus className="h-4 w-4 text-amber-400" />
            Add to Calendar (.ics)
          </button>
          <a
            href={GOOGLE_CALENDAR_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-xl border border-amber-500/30 bg-[#140e0b] px-4 py-2.5 text-sm font-semibold text-amber-100 hover:border-amber-400"
          >
            <CalendarPlus className="h-4 w-4 text-amber-400" />
            Google Calendar
          </a>
        </div>
      </header>

      {/* Live Headcount Totals */}
      <section className="mb-6 grid grid-cols-2 gap-4">
        <div className="rounded-3xl border border-amber-500/25 bg-[#221711] p-5 text-center">
          <div className="text-sm font-semibold uppercase tracking-wider text-amber-300/80">
            Going
          </div>
          <div className="mt-1 text-4xl font-extrabold text-amber-50">
            {loading ? '—' : summary.goingPeople}
          </div>
          <div className="mt-1 text-xs text-amber-200/70">
            {summary.goingParties}{' '}
            {summary.goingParties === 1 ? 'party' : 'parties'}
          </div>
        </div>
        <div className="rounded-3xl border border-amber-500/20 bg-[#221711] p-5 text-center">
          <div className="text-sm font-semibold uppercase tracking-wider text-amber-300/80">
            Maybe
          </div>
          <div className="mt-1 text-4xl font-extrabold text-amber-100">
            {loading ? '—' : summary.maybePeople}
          </div>
          <div className="mt-1 text-xs text-amber-200/70">
            {summary.maybeParties}{' '}
            {summary.maybeParties === 1 ? 'party' : 'parties'}
          </div>
        </div>
      </section>

      {error && (
        <div className="mb-6 rounded-2xl border border-red-400/40 bg-red-950/60 p-4 text-base text-red-200">
          {error}
        </div>
      )}

      {/* Food Sign-Ups by Category */}
      <section className="mb-6 rounded-3xl border border-amber-500/20 bg-[#221711] p-6 shadow-xl">
        <h3 className="mb-4 flex items-center gap-2 text-xl font-bold text-amber-50">
          <Utensils className="h-5 w-5 text-amber-400" />
          Potluck Menu
        </h3>

        {loading ? (
          <p className="text-amber-200/70">Loading potluck items...</p>
        ) : (
          <div className="space-y-5">
            {CATEGORIES.map((cat) => {
              const items = records.filter(
                (r) =>
                  r.status !== "Can't Make It" &&
                  r.category === cat &&
                  r.bringing
              );
              return (
                <div key={cat}>
                  <h4 className="mb-2 text-sm font-bold uppercase tracking-wider text-amber-300">
                    {cat}
                  </h4>
                  {items.length === 0 ? (
                    <p className="text-sm italic text-amber-200/50">
                      Nothing signed up yet
                    </p>
                  ) : (
                    <ul className="space-y-2">
                      {items.map((item) => (
                        <li
                          key={item.id}
                          className="flex items-center justify-between rounded-xl border border-amber-500/15 bg-[#140e0b] px-4 py-2.5 text-base"
                        >
                          <span className="font-medium text-amber-50">
                            {item.bringing}
                          </span>
                          <span className="text-sm text-amber-200/70">
                            {item.name}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Who's Coming */}
      <section className="rounded-3xl border border-amber-500/20 bg-[#221711] p-6 shadow-xl">
        <h3 className="mb-4 flex items-center gap-2 text-xl font-bold text-amber-50">
          <Users className="h-5 w-5 text-amber-400" />
          Who&apos;s Coming
        </h3>

        {loading ? (
          <p className="text-amber-200/70">Loading guest list...</p>
        ) : goingList.length === 0 && maybeList.length === 0 ? (
          <p className="text-amber-200/60">
            No RSVPs yet. Be the first to sign up!
          </p>
        ) : (
          <div className="space-y-4">
            {goingList.length > 0 && (
              <ul className="space-y-2">
                {goingList.map((guest) => (
                  <li
                    key={guest.id}
                    className="flex items-center justify-between rounded-xl border border-amber-500/15 bg-[#140e0b] px-4 py-3 text-base"
                  >
                    <span className="font-semibold text-amber-50">
                      {guest.name}
                    </span>
                    <span className="rounded-full bg-amber-500/20 px-3 py-0.5 text-sm font-semibold text-amber-200">
                      {guest.guestCount}{' '}
                      {guest.guestCount === 1 ? 'guest' : 'guests'}
                    </span>
                  </li>
                ))}
              </ul>
            )}

            {maybeList.length > 0 && (
              <div>
                <h4 className="mb-2 text-sm font-bold uppercase tracking-wider text-amber-300/80">
                  Maybe
                </h4>
                <ul className="space-y-2">
                  {maybeList.map((guest) => (
                    <li
                      key={guest.id}
                      className="flex items-center justify-between rounded-xl border border-amber-500/10 bg-[#140e0b]/70 px-4 py-3 text-base"
                    >
                      <span className="font-medium text-amber-100/90">
                        {guest.name}
                      </span>
                      <span className="rounded-full bg-amber-500/10 px-3 py-0.5 text-sm text-amber-200/70">
                        {guest.guestCount}{' '}
                        {guest.guestCount === 1 ? 'guest' : 'guests'}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </section>
    </main>
  );
}

export default function ListPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-2xl px-4 py-12 text-center text-amber-200">
          Loading...
        </div>
      }
    >
      <ListContent />
    </Suspense>
  );
}
