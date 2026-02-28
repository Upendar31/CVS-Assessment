const { DataTypes } = require('sequelize');
const { ratingsDb } = require('../config/database');

// Maps to the 'ratings' table in ratings.db
const Rating = ratingsDb.define('Rating', {
    ratingId: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        field: 'ratingId',
    },
    userId: {
        type: DataTypes.INTEGER,
        field: 'userId',
    },
    movieId: {
        type: DataTypes.INTEGER,
        field: 'movieId',
    },
    rating: DataTypes.REAL,
    timestamp: DataTypes.INTEGER,
}, {
    tableName: 'ratings',
    freezeTableName: true,
    timestamps: false,
});

module.exports = Rating;
