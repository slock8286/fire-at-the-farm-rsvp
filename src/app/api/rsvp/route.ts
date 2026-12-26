import { NextResponse } from 'next/server';
import {
  createRsvp,
  listRsvps,
  type PotluckCategory,
  type RsvpStatus,
} from '@/lib/airtable';

const VALID_STATUSES: RsvpStatus[] = ['Going', 'Maybe', "Can't Make It"];
const VALID_CATEGORIES: PotluckCategory[] = [
  'Side Dish',
  'Dessert',
  'Drinks',
  'Other',
];

export async function GET() {
  try {
    const records = await listRsvps();

    let goingPeople = 0;
    let maybePeople = 0;
    let goingParties = 0;
    let maybeParties = 0;

    for (const rec of records) {
      if (rec.status === 'Going') {
        goingPeople += rec.guestCount;
        goingParties += 1;
      } else if (rec.status === 'Maybe') {
        maybePeople += rec.guestCount;
        maybeParties += 1;
      }
    }

    return NextResponse.json({
      records,
      summary: {
        goingPeople,
        maybePeople,
        goingParties,
        maybeParties,
      },
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : 'Failed to load RSVPs';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const name = typeof body.name === 'string' ? body.name.trim() : '';
    const status = body.status as RsvpStatus;
    const rawGuestCount = Number(body.guestCount);
    const category = body.category as PotluckCategory | undefined;
    const bringing =
      typeof body.bringing === 'string' ? body.bringing.trim() : '';
    const notes = typeof body.notes === 'string' ? body.notes.trim() : '';

    if (!name) {
      return NextResponse.json(
        { error: 'Please enter your name.' },
        { status: 400 }
      );
    }

    if (!VALID_STATUSES.includes(status)) {
      return NextResponse.json(
        { error: 'Please select a valid RSVP status.' },
        { status: 400 }
      );
    }

    const guestCount =
      status === "Can't Make It"
        ? 0
        : Number.isFinite(rawGuestCount) && rawGuestCount >= 1
          ? Math.floor(rawGuestCount)
          : 1;

    const validCategory =
      category && VALID_CATEGORIES.includes(category) ? category : undefined;

    const created = await createRsvp({
      name,
      status,
      guestCount,
      category: validCategory,
      bringing,
      notes,
    });

    return NextResponse.json({ record: created }, { status: 201 });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : 'Failed to save RSVP';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
