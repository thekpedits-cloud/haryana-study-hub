import { Bucket } from '@upstash/blob';
import { requireAdmin, json } from './_auth.mjs';

export const handler = async (event) => {
  if (event.httpMethod !== 'POST') return json(405, { error: 'Method not allowed' });
  const request = new Request(event.rawUrl || 'https://localhost/delete', { method: 'POST', headers: event.headers || {}, body: event.body || '{}' });
  const user = await requireAdmin(request);
  if (!user) return json(401, { error: 'Admin login required' });
  try {
    const { path } = JSON.parse(event.body || '{}');
    if (typeof path !== 'string' || !/^study\/[a-zA-Z0-9_-]{1,80}\/[\w.\-() ]+$/.test(path)) return json(400, { error: 'Invalid file path' });
    const bucket = Bucket.fromEnv();
    await bucket.delete(path);
    return json(200, { ok: true });
  } catch (error) {
    console.error('Upstash delete error:', error);
    return json(500, { error: error?.message || 'Delete failed' });
  }
};
