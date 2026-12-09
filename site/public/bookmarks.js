const saveMovieBtn = document.getElementById('saveMovieBtn');
const savedMoviesList = document.getElementById('savedMoviesList');
const savedMoviesEmpty = document.getElementById('savedMoviesEmpty');
const bookmarkStorageKey = 'moviefinder.bookmarks';

let bookmarkedMovies = readBookmarks();
let bookmarkMovie;

function readBookmarks() {
  try {
    const stored = JSON.parse(localStorage.getItem(bookmarkStorageKey) ?? '[]');
    return Array.isArray(stored) ? stored : [];
  } catch {
    return [];
  }
}

function setBookmarkMovie(movie) {
  bookmarkMovie = movie;
  updateBookmarkButton();
}

function updateBookmarkButton() {
  if (!saveMovieBtn) return;

  const isSaved = bookmarkedMovies.some((movie) => movie.id === bookmarkMovie?.id);
  saveMovieBtn.setAttribute('aria-pressed', String(isSaved));
  saveMovieBtn.querySelector('span').textContent = isSaved ? 'Saved' : 'Save for later';
}

function updateBookmarks(movies) {
  try {
    localStorage.setItem(bookmarkStorageKey, JSON.stringify(movies));
  } catch {
    window.alert('Could not update saved movies. Check your browser storage settings.');
    return false;
  }

  bookmarkedMovies = movies;
  renderBookmarks();
  updateBookmarkButton();
  return true;
}

function createSavedMovieDetails(movie) {
  const details = document.createElement('div');
  details.className = 'saved-details';

  const title = document.createElement('h2');
  title.textContent = movie.title;
  details.append(title);

  const metadata = [
    movie.year,
    movie.runtime > 0 ? `${movie.runtime} min` : '',
    Number.isFinite(movie.rating) ? `TMDB ${movie.rating.toFixed(1)}/10` : '',
  ].filter(Boolean);

  if (metadata.length) {
    const summary = document.createElement('p');
    summary.textContent = metadata.join(' · ');
    details.append(summary);
  }

  if (movie.genres?.length) {
    const genres = document.createElement('p');
    genres.textContent = movie.genres.join(', ');
    details.append(genres);
  }

  return details;
}

function renderBookmarks() {
  if (!savedMoviesList) return;

  savedMoviesList.replaceChildren();
  savedMoviesEmpty.hidden = bookmarkedMovies.length > 0;

  for (const movie of bookmarkedMovies) {
    const item = document.createElement('li');
    if (/^\/[\w.-]+$/.test(movie.posterPath ?? '')) {
      const poster = document.createElement('img');
      poster.className = 'saved-poster';
      poster.src = `https://image.tmdb.org/t/p/w154${movie.posterPath}`;
      poster.alt = '';
      poster.width = 44;
      poster.height = 66;
      poster.loading = 'lazy';
      item.append(poster);
    }

    const removeBtn = document.createElement('button');
    removeBtn.type = 'button';
    removeBtn.className = 'saved-remove';
    removeBtn.textContent = 'Remove';
    removeBtn.setAttribute('aria-label', `Remove ${movie.title} from saved movies`);
    removeBtn.onclick = () => {
      const nextItem = item.nextElementSibling ?? item.previousElementSibling;
      const nextId = nextItem?.dataset.movieId;
      if (!updateBookmarks(bookmarkedMovies.filter((saved) => saved.id !== movie.id))) return;
      const nextButton = Array.from(savedMoviesList.children)
        .find((entry) => entry.dataset.movieId === nextId)?.querySelector('button');
      (nextButton ?? document.querySelector('.page-link')).focus();
    };

    item.dataset.movieId = movie.id;
    item.append(createSavedMovieDetails(movie), removeBtn);
    savedMoviesList.append(item);
  }
}

saveMovieBtn?.addEventListener('click', () => {
  if (!bookmarkMovie || playBtn.disabled) return;

  const { id, title, poster_path, release_date, runtime, vote_average, vote_count, genres } = bookmarkMovie;
  const isSaved = bookmarkedMovies.some((movie) => movie.id === id);

  if (isSaved) {
    updateBookmarks(bookmarkedMovies.filter((movie) => movie.id !== id));
  } else {
    const movie = {
      id,
      title,
      posterPath: poster_path,
      year: release_date?.slice(0, 4),
      runtime,
      rating: vote_count > 0 ? vote_average : null,
      genres: genres?.map((genre) => genre.name),
    };
    if (updateBookmarks([...bookmarkedMovies, movie])) showRandomMovie(id);
  }
});

function refreshBookmarks() {
  bookmarkedMovies = readBookmarks();
  renderBookmarks();
  updateBookmarkButton();
}

window.addEventListener('pageshow', refreshBookmarks);
window.addEventListener('storage', (event) => {
  if (event.key === bookmarkStorageKey || event.key === null) refreshBookmarks();
});
refreshBookmarks();
