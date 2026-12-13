import { uploadHandler, uniquePath, BlobError } from '@upstash/blob';
import { requireAdmin } from './_auth.mjs';

const uploads = uploadHandler({
  constraints: { maxSize: '200mb', contentTypes: ['video/*', 'application/pdf'] },
  multipart: '16mb',
  onBeforeUpload: async ({ request, file }) => {
    const user = await requireAdmin(request);
    if (!user) throw new BlobError('unauthorized', { message: 'Admin login required.' });
    const folder = new URL(request.url).searchParams.get('folder') || '';
    if (!/^[a-zA-Z0-9_-]{1,80}$/.test(folder)) throw new BlobError('invalid_input', { message: 'Invalid folder.' });
    const safeName = file.name.replace(/[^\w.\-() ]+/g, '_').slice(0, 150) || 'file';
    return { path: uniquePath(`study/${folder}/${Date.now()}_${safeName}`), metadata: { owner: user.id } };
  }
});

export const handler = async (event) => {
  try {
    const url = event.rawUrl || `https://${event.headers?.host || 'localhost'}${event.path || '/.netlify/functions/upstash-upload'}`;
    const headers = new Headers(event.headers || {});
    let body;
    if (event.httpMethod !== 'GET' && event.httpMethod !== 'HEAD') {
      body = event.isBase64Encoded ? Buffer.from(event.body || '', 'base64') : (event.body || '');
    }
    const request = new Request(url, { method: event.httpMethod || 'GET', headers, body });
    const response = (event.httpMethod === 'GET' ? await uploads.GET(request) : await uploads.POST(request));
    const responseBody = await response.text();
    const responseHeaders = Object.fromEntries(response.headers.entries());
    return { statusCode: response.status, headers: responseHeaders, body: responseBody };
  } catch (error) {
    console.error('Upstash upload handler error:', error);
    return { statusCode: 500, headers: { 'content-type': 'application/json' }, body: JSON.stringify({ message: 'Upload service error.' }) };
  }
};
