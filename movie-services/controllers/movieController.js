const movieService = require('../services/movieService');

// GET /movies — list all movies with pagination
async function listAllMovies(req, res) {
    const page = parseInt(req.query.page, 10) || 1;
    try {
        const result = await movieService.getAllMovies(page);
        res.json(result);
    } catch (err) {
        console.error('listAllMovies error:', err.message);
        res.status(500).json({ error: 'Internal server error' });
    }
}

// GET /movies/:id — get full details for one movie
async function getMovieDetails(req, res) {
    const movieId = parseInt(req.params.id, 10);

    if (isNaN(movieId)) {
        return res.status(400).json({ error: 'Invalid movie id. Must be a number.' });
    }

    try {
        const movie = await movieService.getMovieDetails(movieId);
        if (!movie) {
            return res.status(404).json({ error: 'Movie not found' });
        }
        res.json(movie);
    } catch (err) {
        console.error('getMovieDetails error:', err.message);
        res.status(500).json({ error: 'Internal server error' });
    }
}

// GET /movies/year/:year — movies from a specific year, sortable
async function getMoviesByYear(req, res) {
    const { year } = req.params;
    const page = parseInt(req.query.page, 10) || 1;
    const sort = req.query.sort || 'asc';

    if (!/^\d{4}$/.test(year)) {
        return res.status(400).json({ error: 'Invalid year format. Use YYYY.' });
    }

    try {
        const result = await movieService.getMoviesByYear(year, page, sort);
        res.json(result);
    } catch (err) {
        console.error('getMoviesByYear error:', err.message);
        res.status(500).json({ error: 'Internal server error' });
    }
}

// GET /movies/genre/:genre — movies filtered by genre
async function getMoviesByGenre(req, res) {
    const { genre } = req.params;
    const page = parseInt(req.query.page, 10) || 1;

    try {
        const result = await movieService.getMoviesByGenre(genre, page);
        res.json(result);
    } catch (err) {
        console.error('getMoviesByGenre error:', err.message);
        res.status(500).json({ error: 'Internal server error' });
    }
}

module.exports = {
    listAllMovies,
    getMovieDetails,
    getMoviesByYear,
    getMoviesByGenre,
};
