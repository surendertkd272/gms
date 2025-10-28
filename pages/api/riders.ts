import type { NextApiRequest, NextApiResponse } from 'next';
import { db } from '../../lib/db';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    if (req.method === 'GET') {
      const riders = db.getRiders();
      return res.status(200).json(riders);
    }

    return res.setHeader('Allow', ['GET']).status(405).end(`Method ${req.method} Not Allowed`);
  } catch (err: any) {
    console.error('API /riders error', err);
    return res.status(500).json({ error: err?.message || 'Internal error' });
  }
}
