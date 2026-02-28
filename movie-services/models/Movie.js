const { DataTypes } = require('sequelize');
const { moviesDb } = require('../config/database');

// Maps to the 'movies' table in movies.db
const Movie = moviesDb.define('Movie', {
    movieId: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        field: 'movieId',
    },
    imdbId: {
        type: DataTypes.TEXT,
        field: 'imdbId',
    },
    title: DataTypes.TEXT,
    overview: DataTypes.TEXT,
    productionCompanies: {
        type: DataTypes.TEXT,
        field: 'productionCompanies',
    },
    releaseDate: {
        type: DataTypes.TEXT,
        field: 'releaseDate',
    },
    budget: DataTypes.INTEGER,
    revenue: DataTypes.INTEGER,
    runtime: DataTypes.REAL,
    language: DataTypes.TEXT,
    genres: DataTypes.TEXT,
    status: DataTypes.TEXT,
}, {
    tableName: 'movies',
    freezeTableName: true,
    timestamps: false,
});

module.exports = Movie;
