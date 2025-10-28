import type { NextApiRequest, NextApiResponse } from 'next';
import { db } from '../../lib/db';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    if (req.method === 'GET') {
      const accs = db.getAccreditations();
      return res.status(200).json(accs);
    }

    if (req.method === 'POST') {
      const body = req.body; // expects { rider_id }
      const result = db.createAccreditation(body);
      if (result.success) return res.status(201).json(result);
      return res.status(400).json(result);
    }

    return res.setHeader('Allow', ['GET','POST']).status(405).end(`Method ${req.method} Not Allowed`);
  } catch (err: any) {
    console.error('API /accreditations error', err);
    return res.status(500).json({ error: err?.message || 'Internal error' });
  }
}
