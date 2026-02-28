require('dotenv').config();
const express = require('express');
const movieRoutes = require('./routes/movies');

const app = express();

app.use(express.json());

// all movie endpoints live under /movies
app.use('/movies', movieRoutes);

// simple health check
app.get('/', (req, res) => {
    res.json({ status: 'ok', message: 'Movie API is running' });
});

// catch-all for bad routes
app.use((req, res) => {
    res.status(404).json({ error: 'Route not found' });
});

// generic error handler
app.use((err, req, res, _next) => {
    console.error('Unhandled error:', err.message);
    res.status(500).json({ error: 'Internal server error' });
});

// only start listening when we run this file directly (not during tests)
if (require.main === module) {
    const PORT = process.env.PORT || 3000;
    app.listen(PORT, () => {
        console.log(`Movie API running on port ${PORT}`);
    });
}

module.exports = app;
