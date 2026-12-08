
export default async function (request) {
  const key = process.env.TMDB_API_KEY;

  if (!key) {
    return new Response('TMDB_API_KEY is missing', { status: 500 });
  }

  const { searchParams } = new URL(request.url);
  const action = searchParams.get('action');
  const id = searchParams.get('id');

  let endpoint;

  if (action === 'genres') {
    endpoint = '/genre/movie/list';
  } else if (action === 'discover' && /^\d+$/.test(id ?? '')) {
    endpoint = '/discover/movie';
  } else if (action === 'details' && /^\d+$/.test(id ?? '')) {
    endpoint = `/movie/${id}`;
  } else {
    return new Response('Invalid movie request', { status: 400 });
  }

  const url = new URL(`https://api.themoviedb.org/3${endpoint}`);
  url.searchParams.set('api_key', key);

  if (action === 'discover') {
    url.searchParams.set('with_genres', id);
  }

  try {
    const response = await fetch(url);

    if (!response.ok) {
      return new Response(`TMDB returned ${response.status}`, { status: 502 });
    }

    return Response.json(await response.json());
  } catch {
    return new Response('Could not reach TMDB', { status: 502 });
  }
}