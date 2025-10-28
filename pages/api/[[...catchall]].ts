import type { NextApiRequest, NextApiResponse } from 'next';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const path = Array.isArray(req.query.catchall) ? `/${req.query.catchall.join('/')}` : (req.query.catchall ? `/${req.query.catchall}` : '/');

  // Log server-side for debugging in terminal
  console.log(`[API CATCHALL] ${req.method} ${path}`, {
    query: req.query,
    headers: req.headers,
    body: req.body,
  });

  // Return diagnostic info so the client can see what it requested
  return res.status(200).json({
    diagnostic: true,
    path,
    method: req.method,
    query: req.query,
    headers: {
      accept: req.headers.accept,
      'content-type': req.headers['content-type'] || null,
      host: req.headers.host,
    },
    body: req.body,
    message: 'Catch-all API route — request received. If you expected a specific API, add a matching route under pages/api or adjust the client URL.'
  });
}
