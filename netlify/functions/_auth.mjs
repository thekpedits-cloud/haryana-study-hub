const SUPABASE_URL = 'https://sszirlqjmyiicrorcifr.supabase.co';
const SUPABASE_KEY = 'sb_publishable_xgbhxEanX8cSqoelkyDNWA_-Nv1fRi2';
const ADMIN_UID = 'e8739660-6af6-4f30-90f6-2354c05a30e7';

export async function requireAdmin(request) {
  const header = request.headers.get('authorization') || '';
  const match = header.match(/^Bearer\s+(.+)$/i);
  if (!match) return null;
  try {
    const response = await fetch(`${SUPABASE_URL}/auth/v1/user`, {
      headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${match[1]}` }
    });
    if (!response.ok) return null;
    const user = await response.json();
    return user?.id === ADMIN_UID ? user : null;
  } catch { return null; }
}

export function json(statusCode, data) {
  return { statusCode, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' }, body: JSON.stringify(data) };
}
