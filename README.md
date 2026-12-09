# MovieFinder

MovieFinder is a JavaScript movie picker I built to learn how to work with
REST APIs. The live integration uses TMDB to load genres, discover movies
in a selected genre, and fetch details for a randomly selected title.

[Live demo](https://mymoviefinder-js.netlify.app/)

## Features

- Pick a genre and get a movie recommendation with its poster, synopsis,
  release year, runtime, and TMDB rating when available.
- Use **Love it**, **Not for me**, or **Save for later** to get another
  recommendation.
- Open **Saved movies** to revisit or remove bookmarks. Your list stays in
  the same browser across visits.

## Run locally

1. Create a `.env` file in the project root.
2. Add `TMDB_API_KEY=your_key_here` using your TMDB API key.
3. From the project root, run:

   ```sh
   npx netlify-cli dev
   ```

4. Open the local URL printed in the terminal.

The JavaScript frontend calls a Netlify Function to fetch genres, discover
movies by genre, and load movie details. The function reads the TMDB API
key from its environment.

Movie data and posters are provided by [TMDB](https://www.themoviedb.org/).
