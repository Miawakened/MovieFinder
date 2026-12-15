const playBtn = document.getElementById('playBtn');
const status = document.createElement('p');
const rateLimitMessage = 'Too many requests. Wait a moment and try again.';
status.setAttribute('role', 'status');
playBtn.insertAdjacentElement('afterend', status);

async function fetchTmdb(action, id) {
  const params = new URLSearchParams({ action });

  if (id !== undefined) {
    params.set('id', id);
  }

  const response = await fetch(`/.netlify/functions/tmdb?${params}`);

  if (!response.ok) {
    throw new Error(`Movie request failed (${response.status})`, { cause: response.status });
  }

  return response.json();
}

async function showRandomMovie(excludedMovieId) {
  if (playBtn.disabled) return;

  playBtn.disabled = true;
  status.textContent = 'Finding a movie…';

  try {
    const { results } = await fetchTmdb('discover', getSelectedGenre());

    if (!results.length) {
      status.textContent = 'No movies found for this genre. Try another one.';
      return;
    }

    const alternatives = results.filter((movie) => movie.id !== excludedMovieId);
    const movie = getRandomMovie(alternatives.length ? alternatives : results);
    const details = await fetchTmdb('details', movie.id);

    clearCurrentMovie();
    displayMovie(details);
    status.textContent = '';
  } catch (error) {
    status.textContent = error.cause === 429
      ? rateLimitMessage
      : 'Could not load a movie. Try again.';
  } finally {
    playBtn.disabled = false;
  }
}

async function loadGenres() {
  playBtn.disabled = true;

  try {
    const { genres } = await fetchTmdb('genres');
    populateGenreDropdown(genres);
    playBtn.disabled = false;
  } catch (error) {
    status.textContent = error.cause === 429
      ? 'Too many requests. Wait a moment, then refresh.'
      : 'Could not load genres. Refresh to try again.';
  }
}

playBtn.onclick = () => showRandomMovie();
loadGenres();
