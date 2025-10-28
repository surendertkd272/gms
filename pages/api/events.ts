import type { NextApiRequest, NextApiResponse } from 'next';
import { db } from '../../lib/db';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    if (req.method === 'GET') {
      const events = db.getEvents();
      return res.status(200).json(events);
    }

    if (req.method === 'POST') {
      const result = db.createEvent(req.body);
      return res.status(201).json({ success: true, event: result });
    }

    if (req.method === 'PUT') {
      const result = db.updateEvent(req.body);
      return res.status(200).json({ success: true, event: result });
    }

    return res.setHeader('Allow', ['GET', 'POST', 'PUT']).status(405).end(`Method ${req.method} Not Allowed`);
  } catch (err: any) {
    console.error('API /events error', err);
    return res.status(500).json({ error: err?.message || 'Internal error' });
  }
}
