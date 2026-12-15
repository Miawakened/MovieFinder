// Populate dropdown menu with all the available genres
const populateGenreDropdown = (genres) => {
  const select = document.getElementById('genres')

  for (const genre of genres) {
      let option = document.createElement("option");
      option.value = genre.id;
      option.text = genre.name;
      select.appendChild(option);
  }
};

// Returns the current genre selection from the dropdown menu
const getSelectedGenre = () => {
  const selectedGenre = document.getElementById('genres').value;
  return selectedGenre;
};

// Displays the like and dislike buttons on the page
const showBtns = () => {
  const btnDiv = document.getElementById('likeOrDislikeBtns');
  btnDiv.removeAttribute('hidden');
};

// Clear the current movie from the screen
const clearCurrentMovie = () => {
  const movieInfoSection = document.getElementById('movieInfo');
  const moviePosterDiv = document.getElementById('moviePoster');
  const movieTextDiv = document.getElementById('movieText');
  moviePosterDiv.innerHTML = '';
  movieTextDiv.innerHTML = '';
  movieInfoSection.classList.remove('has-movie');
}

// After liking a movie, clears the current movie from the screen and gets another random movie
const likeMovie = () => {
  clearCurrentMovie();
  showRandomMovie();
};

// After disliking a movie, clears the current movie from the screen and gets another random movie
const dislikeMovie = () => {
  clearCurrentMovie();
  showRandomMovie();
};

// Create HTML for movie poster
const createMoviePoster = (posterPath) => {
  const moviePosterUrl = `https://image.tmdb.org/t/p/original/${posterPath}`;

  const posterImg = document.createElement('img');
  posterImg.setAttribute('src', moviePosterUrl);
  posterImg.setAttribute('alt', 'Movie poster');

  return posterImg;
};

// Create metadata pills (year, runtime, rating)
const createMovieMeta = (movieInfo) => {
  const metaDiv = document.createElement('div');
  metaDiv.className = 'movie-meta';

  if (movieInfo.release_date) {
    const year = document.createElement('span');
    year.className = 'meta-pill';
    year.textContent = movieInfo.release_date.slice(0, 4);
    metaDiv.appendChild(year);
  }

  if (movieInfo.runtime) {
    const runtime = document.createElement('span');
    runtime.className = 'meta-pill';
    const hours = Math.floor(movieInfo.runtime / 60);
    const mins = movieInfo.runtime % 60;
    runtime.textContent = hours ? `${hours}h ${mins}m` : `${mins}m`;
    metaDiv.appendChild(runtime);
  }

  if (movieInfo.vote_average) {
    const rating = document.createElement('span');
    rating.className = 'meta-pill rating';
    rating.innerHTML = `<i class="fa-solid fa-star"></i> ${movieInfo.vote_average.toFixed(1)}/10`;
    metaDiv.appendChild(rating);
  }

  return metaDiv;
};

// Create genre vibe tags
const createMovieTags = (genres) => {
  const tagsDiv = document.createElement('div');
  tagsDiv.className = 'movie-tags';

  if (!genres || !genres.length) return tagsDiv;

  genres.slice(0, 4).forEach((genre) => {
    const tag = document.createElement('span');
    tag.className = 'vibe-tag';
    tag.textContent = genre.name.toLowerCase();
    tagsDiv.appendChild(tag);
  });

  return tagsDiv;
};

// Create HTML for movie title
const createMovieTitle = (title) => {
  const titleHeader = document.createElement('h2');
  titleHeader.setAttribute('id', 'movieTitle');
  titleHeader.textContent = title;

  return titleHeader;
};

// Create HTML for movie overview
const createMovieOverview = (overview) => {
  const overviewParagraph = document.createElement('p');
  overviewParagraph.setAttribute('id', 'movieOverview');
  overviewParagraph.textContent = overview;

  return overviewParagraph;
};

// Returns a random movie from the first page of movies
const getRandomMovie = (movies) => {
  const randomIndex = Math.floor(Math.random() * movies.length);
  const randomMovie = movies[randomIndex];
  return randomMovie;
};

// Uses the DOM to create HTML to display the movie
const displayMovie = (movieInfo) => {
  const movieInfoSection = document.getElementById('movieInfo');
  const moviePosterDiv = document.getElementById('moviePoster');
  const movieTextDiv = document.getElementById('movieText');
  const likeBtn = document.getElementById('likeBtn');
  const dislikeBtn = document.getElementById('dislikeBtn');

  const titleHeader = createMovieTitle(movieInfo.title);
  const movieMeta = createMovieMeta(movieInfo);
  const movieTags = createMovieTags(movieInfo.genres);
  const overviewText = createMovieOverview(movieInfo.overview);

  if (movieInfo.poster_path) {
    moviePosterDiv.appendChild(createMoviePoster(movieInfo.poster_path));
  }
  movieTextDiv.appendChild(titleHeader);
  movieTextDiv.appendChild(movieMeta);
  movieTextDiv.appendChild(movieTags);
  movieTextDiv.appendChild(overviewText);

  movieInfoSection.classList.add('has-movie');

  showBtns();
  likeBtn.onclick = likeMovie;
  dislikeBtn.onclick = dislikeMovie;
  setBookmarkMovie(movieInfo);

};
