const { Sequelize } = require('sequelize');
const path = require('path');

// Set up connections to both sqlite databases
// Paths can be overridden with env vars if needed
const moviesDb = new Sequelize({
    dialect: 'sqlite',
    storage: path.resolve(__dirname, '..', process.env.MOVIES_DB_PATH || './db/movies.db'),
    logging: false,
});

const ratingsDb = new Sequelize({
    dialect: 'sqlite',
    storage: path.resolve(__dirname, '..', process.env.RATINGS_DB_PATH || './db/ratings.db'),
    logging: false,
});

module.exports = { moviesDb, ratingsDb };
