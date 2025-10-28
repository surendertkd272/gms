import type { NextApiRequest, NextApiResponse } from 'next';
import { db } from '../../../../lib/db';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const { id } = req.query as { id?: string };
  if (!id) return res.status(400).json({ success: false, message: 'Missing class id' });

  try {
    if (req.method === 'GET') {
      const entries = db.getEntriesForClass(id);
      return res.status(200).json(entries);
    }

    if (req.method === 'POST') {
      // Accept either { entries: [...] } or an array in the body
      const payload = Array.isArray(req.body) ? req.body : (req.body.entries ?? req.body);
      const result = db.addEntriesToClass(id, payload);
      if (result.success) return res.status(201).json(result);
      return res.status(400).json(result);
    }

    return res.setHeader('Allow', ['GET','POST']).status(405).end(`Method ${req.method} Not Allowed`);
  } catch (err: any) {
    console.error('API /classes/[id]/entries error', err);
    return res.status(500).json({ error: err?.message || 'Internal error' });
  }
}
