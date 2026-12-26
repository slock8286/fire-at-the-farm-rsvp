import { NextResponse } from 'next/server';
import { Resend } from 'resend';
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
    const email = typeof body.email === 'string' ? body.email.trim() : '';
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

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { error: 'Please enter a valid email address.' },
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

    if (process.env.RESEND_API_KEY) {
      try {
        const resend = new Resend(process.env.RESEND_API_KEY);
        const dishLine =
          status !== "Can't Make It" && bringing
            ? `<p><strong>Bringing:</strong> ${bringing}${validCategory ? ` (${validCategory})` : ''}</p>`
            : '';
        const partyLine =
          status !== "Can't Make It"
            ? `<p><strong>Party Size:</strong> ${guestCount}</p>`
            : '';

        await resend.emails.send({
          from: 'Fire at the Farm <onboarding@resend.dev>',
          replyTo: 'scott@lockett.us',
          to: email,
          subject: `RSVP Confirmed: Fire at the Farm (${status})`,
          html: `
            <div style="font-family: sans-serif; max-width: 520px; margin: 0 auto; color: #1c140e;">
              <h2 style="color: #b45309;">Thanks for RSVPing, ${name}!</h2>
              <p>We&apos;ve got your response: <strong>${status}</strong></p>
              ${partyLine}
              ${dishLine}
              <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 20px 0;" />
              <p><strong>Event:</strong> Fire at the Farm (A Usually Annual Tradition)</p>
              <p><strong>When:</strong> Thursday, December 31, 2026 • Fire lights at 5:30 PM ET</p>
              <p><strong>Where:</strong> The Lockett&apos;s, Buttermilk Farms, 7000 Buttermilk Rd., Lenoir City, TN</p>
              <p style="margin-top: 16px;">We&apos;ll have hot dogs, buns, condiments, and S&apos;mores! You bring a side dish, dessert, or drinks.</p>
              <p style="margin-top: 20px;"><a href="https://bourkard.com/list" style="color: #b45309; font-weight: bold;">See who&apos;s coming &amp; the potluck menu →</a></p>
            </div>
          `,
        });
      } catch (emailErr) {
        console.error('Failed to send confirmation email:', emailErr);
      }
    }

    return NextResponse.json({ record: created }, { status: 201 });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : 'Failed to save RSVP';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
