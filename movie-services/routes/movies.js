const express = require('express');
const router = express.Router();
const movieController = require('../controllers/movieController');

// list all movies, paginated
router.get('/', movieController.listAllMovies);

// movies from a given year (supports ?sort=desc)
router.get('/year/:year', movieController.getMoviesByYear);

// movies filtered by genre
router.get('/genre/:genre', movieController.getMoviesByGenre);

// details for a single movie — this goes last so it doesn't
// accidentally match "year" or "genre" as an :id
router.get('/:id', movieController.getMovieDetails);

module.exports = router;
