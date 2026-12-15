export const config = {
  path: '/.netlify/functions/tmdb',
  rateLimit: {
    windowLimit: 30,
    windowSize: 60,
    aggregateBy: ['ip', 'domain'],
  },
};

const cacheSeconds = { genres: 86400, discover: 300, details: 900 };

function errorResponse(message, status, retryAfter = null) {
  const headers = new Headers({ 'Cache-Control': 'no-store' });
  if (retryAfter) headers.set('Retry-After', retryAfter);
  return new Response(message, { status, headers });
}

function isMovieData(data, action, id) {
  if (!data || typeof data !== 'object' || data.success === false) return false;

  if (action === 'genres') {
    return Array.isArray(data.genres) && data.genres.every(
      (genre) => Number.isInteger(genre?.id) && typeof genre.name === 'string'
    );
  }
  if (action === 'discover') {
    return Array.isArray(data.results) && data.results.every(
      (movie) => Number.isInteger(movie?.id)
    );
  }
  return data.id === Number(id) && typeof data.title === 'string'
    && typeof data.overview === 'string'
    && (data.genres == null || (Array.isArray(data.genres)
      && data.genres.every((genre) => typeof genre?.name === 'string')))
    && [data.release_date, data.poster_path].every((value) => value == null || typeof value === 'string')
    && [data.runtime, data.vote_average, data.vote_count].every((value) => value == null || Number.isFinite(value));
}

export default async function (request) {
  const key = process.env.TMDB_API_KEY;

  if (!key) {
    return errorResponse('TMDB_API_KEY is missing', 500);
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
    return errorResponse('Invalid movie request', 400);
  }

  const url = new URL(`https://api.themoviedb.org/3${endpoint}`);
  url.searchParams.set('api_key', key);

  if (action === 'discover') {
    url.searchParams.set('with_genres', id);
  }

  const signal = AbortSignal.timeout(5000);
  try {
    const response = await fetch(url, { signal });

    if (response.status === 429) {
      return errorResponse('TMDB rate limit reached', 429, response.headers.get('Retry-After'));
    }

    if (!response.ok) {
      return errorResponse(`TMDB returned ${response.status}`, 502);
    }

    const data = await response.json();
    if (!isMovieData(data, action, id)) {
      return errorResponse('Invalid response from TMDB', 502);
    }

    return Response.json(data, {
      headers: {
        'Cache-Control': 'no-store',
        'Netlify-CDN-Cache-Control': `public, durable, s-maxage=${cacheSeconds[action]}`,
        'Netlify-Vary': 'query=action|id',
      },
    });
  } catch {
    if (signal.aborted) return errorResponse('TMDB request timed out', 504);
    return errorResponse('Could not load data from TMDB', 502);
  }
}
