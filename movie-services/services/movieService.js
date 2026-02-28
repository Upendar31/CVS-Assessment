const Movie = require('../models/Movie');
const Rating = require('../models/Rating');
const { Op, fn, col } = require('sequelize');

const PAGE_SIZE = 50;

// columns we need for the list views
const listFields = ['movieId', 'imdbId', 'title', 'genres', 'releaseDate', 'budget'];

// The db stores budget as a plain number, so we format it to look like "$1,000,000"
function dollarFormat(budget) {
    if (budget == null) return null;
    return '$' + Number(budget).toLocaleString('en-US');
}

// genres and production companies are stored as JSON arrays in the db,
// e.g. [{"id": 27, "name": "Horror"}, ...] — we just want the names
function extractNames(jsonString) {
    if (!jsonString) return null;
    try {
        return JSON.parse(jsonString).map(item => item.name).join(', ');
    } catch (e) {
        return jsonString;
    }
}

// takes raw movie rows and picks out just the fields we need for list views
function formatForList(movies) {
    return movies.map(m => ({
        imdbId: m.imdbId,
        title: m.title,
        genres: extractNames(m.genres),
        releaseDate: m.releaseDate,
        budget: dollarFormat(m.budget),
    }));
}

// wraps list results with pagination info
function paginate(rows, total, page) {
    return {
        data: formatForList(rows),
        currentPage: page,
        totalPages: Math.ceil(total / PAGE_SIZE),
        totalResults: total,
    };
}

// -- List all movies, 50 per page --
async function getAllMovies(page = 1) {
    const offset = (page - 1) * PAGE_SIZE;

    const { rows, count } = await Movie.findAndCountAll({
        attributes: listFields,
        limit: PAGE_SIZE,
        offset,
    });

    return paginate(rows, count, page);
}

// -- Get details for a single movie (includes avg rating from ratings db) --
async function getMovieDetails(movieId) {
    const movie = await Movie.findOne({ where: { movieId } });
    if (!movie) return null;

    // pull the average rating from the separate ratings database
    const result = await Rating.findOne({
        attributes: [[fn('AVG', col('rating')), 'averageRating']],
        where: { movieId },
    });

    let avgRating = result?.dataValues?.averageRating;
    avgRating = avgRating ? parseFloat(avgRating.toFixed(2)) : null;

    return {
        imdbId: movie.imdbId,
        title: movie.title,
        description: movie.overview,
        releaseDate: movie.releaseDate,
        budget: dollarFormat(movie.budget),
        runtime: movie.runtime,
        averageRating: avgRating,
        genres: extractNames(movie.genres),
        originalLanguage: movie.language,
        productionCompanies: extractNames(movie.productionCompanies),
    };
}

// -- Movies from a given year, sorted by release date --
async function getMoviesByYear(year, page = 1, sort = 'asc') {
    const offset = (page - 1) * PAGE_SIZE;
    const direction = sort.toUpperCase() === 'DESC' ? 'DESC' : 'ASC';

    const { rows, count } = await Movie.findAndCountAll({
        attributes: listFields,
        where: {
            releaseDate: { [Op.like]: `${year}-%` },
        },
        order: [['releaseDate', direction]],
        limit: PAGE_SIZE,
        offset,
    });

    return paginate(rows, count, page);
}

// -- Movies filtered by genre --
async function getMoviesByGenre(genre, page = 1) {
    const offset = (page - 1) * PAGE_SIZE;

    const { rows, count } = await Movie.findAndCountAll({
        attributes: listFields,
        where: {
            genres: { [Op.like]: `%${genre}%` },
        },
        limit: PAGE_SIZE,
        offset,
    });

    return paginate(rows, count, page);
}

module.exports = {
    getAllMovies,
    getMovieDetails,
    getMoviesByYear,
    getMoviesByGenre,
};
