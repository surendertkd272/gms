import type { NextApiRequest, NextApiResponse } from 'next';
import { db } from '../../lib/db';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    if (req.method === 'POST') {
      const body = req.body;
      const result = db.createRegistration(body);
      if (result.success) return res.status(201).json(result);
      return res.status(400).json(result);
    }

    return res.setHeader('Allow', ['POST']).status(405).end(`Method ${req.method} Not Allowed`);
  } catch (err: any) {
    console.error('API /registrations error', err);
    return res.status(500).json({ error: err?.message || 'Internal error' });
  }
}
