export type RsvpStatus = 'Going' | 'Maybe' | "Can't Make It";
export type PotluckCategory = 'Side Dish' | 'Dessert' | 'Drinks' | 'Other';

export interface RsvpRecord {
  id: string;
  name: string;
  status: RsvpStatus;
  guestCount: number;
  category?: PotluckCategory;
  bringing?: string;
  notes?: string;
}

export interface CreateRsvpInput {
  name: string;
  status: RsvpStatus;
  guestCount: number;
  category?: PotluckCategory;
  bringing?: string;
  notes?: string;
}

interface AirtableRecord {
  id: string;
  fields: {
    Name?: string;
    'RSVP Status'?: RsvpStatus;
    'Guest Count'?: number;
    Category?: PotluckCategory;
    "What You're Bringing"?: string;
    Notes?: string;
  };
}

function getAirtableConfig() {
  const token = process.env.AIRTABLE_API_TOKEN;
  const baseId = process.env.AIRTABLE_BASE_ID;
  const tableId = process.env.AIRTABLE_TABLE_ID || 'RSVP & Potluck';

  if (!token || !baseId) {
    throw new Error(
      'Airtable configuration is missing. Please set AIRTABLE_API_TOKEN, AIRTABLE_BASE_ID, and AIRTABLE_TABLE_ID.'
    );
  }

  return { token, baseId, tableId };
}

export async function listRsvps(): Promise<RsvpRecord[]> {
  const { token, baseId, tableId } = getAirtableConfig();
  const url = new URL(
    `https://api.airtable.com/v0/${baseId}/${encodeURIComponent(tableId)}`
  );

  const allRecords: RsvpRecord[] = [];
  let offset: string | undefined;

  do {
    if (offset) {
      url.searchParams.set('offset', offset);
    } else {
      url.searchParams.delete('offset');
    }

    const res = await fetch(url.toString(), {
      headers: {
        Authorization: `Bearer ${token}`,
      },
      cache: 'no-store',
    });

    if (!res.ok) {
      const errorText = await res.text();
      throw new Error(`Airtable fetch failed (${res.status}): ${errorText}`);
    }

    const data = (await res.json()) as {
      records: AirtableRecord[];
      offset?: string;
    };

    for (const rec of data.records) {
      const name = rec.fields.Name?.trim();
      if (!name) continue;
      allRecords.push({
        id: rec.id,
        name,
        status: rec.fields['RSVP Status'] || 'Going',
        guestCount:
          typeof rec.fields['Guest Count'] === 'number'
            ? rec.fields['Guest Count']
            : 1,
        category: rec.fields.Category,
        bringing: rec.fields["What You're Bringing"]?.trim() || undefined,
        notes: rec.fields.Notes?.trim() || undefined,
      });
    }

    offset = data.offset;
  } while (offset);

  return allRecords;
}

export async function createRsvp(input: CreateRsvpInput): Promise<RsvpRecord> {
  const { token, baseId, tableId } = getAirtableConfig();
  const url = `https://api.airtable.com/v0/${baseId}/${encodeURIComponent(tableId)}`;

  const fields: Record<string, string | number> = {
    Name: input.name.trim(),
    'RSVP Status': input.status,
    'Guest Count': input.guestCount,
  };

  if (input.category) {
    fields['Category'] = input.category;
  }
  if (input.bringing?.trim()) {
    fields["What You're Bringing"] = input.bringing.trim();
  }
  if (input.notes?.trim()) {
    fields['Notes'] = input.notes.trim();
  }

  const res = await fetch(url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ fields }),
  });

  if (!res.ok) {
    const errorText = await res.text();
    throw new Error(`Airtable create failed (${res.status}): ${errorText}`);
  }

  const rec = (await res.json()) as AirtableRecord;
  return {
    id: rec.id,
    name: rec.fields.Name || input.name.trim(),
    status: rec.fields['RSVP Status'] || input.status,
    guestCount:
      typeof rec.fields['Guest Count'] === 'number'
        ? rec.fields['Guest Count']
        : input.guestCount,
    category: rec.fields.Category,
    bringing: rec.fields["What You're Bringing"]?.trim() || undefined,
    notes: rec.fields.Notes?.trim() || undefined,
  };
}
