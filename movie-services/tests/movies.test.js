const request = require('supertest');
const app = require('../server');

describe('Movie API', () => {

    // --- List All Movies ---
    describe('GET /movies', () => {
        it('returns paginated list of movies', async () => {
            const res = await request(app).get('/movies');
            expect(res.statusCode).toBe(200);
            expect(res.body).toHaveProperty('data');
            expect(res.body).toHaveProperty('currentPage', 1);
            expect(res.body).toHaveProperty('totalPages');
            expect(res.body).toHaveProperty('totalResults');
            expect(Array.isArray(res.body.data)).toBe(true);
        });

        it('returns at most 50 movies per page', async () => {
            const res = await request(app).get('/movies?page=1');
            expect(res.body.data.length).toBeLessThanOrEqual(50);
        });

        it('has the right columns on each movie', async () => {
            const res = await request(app).get('/movies?page=1');
            const movie = res.body.data[0];
            expect(movie).toHaveProperty('imdbId');
            expect(movie).toHaveProperty('title');
            expect(movie).toHaveProperty('genres');
            expect(movie).toHaveProperty('releaseDate');
            expect(movie).toHaveProperty('budget');
        });

        it('formats budget with a dollar sign', async () => {
            const res = await request(app).get('/movies?page=1');
            const withBudget = res.body.data.find(m => m.budget && m.budget !== '$0');
            if (withBudget) {
                expect(withBudget.budget).toMatch(/^\$/);
            }
        });

        it('respects the page query param', async () => {
            const res = await request(app).get('/movies?page=2');
            expect(res.statusCode).toBe(200);
            expect(res.body.currentPage).toBe(2);
        });
    });

    // --- Movie Details ---
    describe('GET /movies/:id', () => {
        it('returns full details for a movie', async () => {
            const res = await request(app).get('/movies/2');
            expect(res.statusCode).toBe(200);
            expect(res.body).toHaveProperty('imdbId');
            expect(res.body).toHaveProperty('title');
            expect(res.body).toHaveProperty('description');
            expect(res.body).toHaveProperty('releaseDate');
            expect(res.body).toHaveProperty('budget');
            expect(res.body).toHaveProperty('runtime');
            expect(res.body).toHaveProperty('genres');
            expect(res.body).toHaveProperty('originalLanguage');
            expect(res.body).toHaveProperty('productionCompanies');
        });

        it('includes the average rating', async () => {
            const res = await request(app).get('/movies/2');
            expect(res.body).toHaveProperty('averageRating');
        });

        it('shows budget in dollars', async () => {
            const res = await request(app).get('/movies/2');
            if (res.body.budget) {
                expect(res.body.budget).toMatch(/^\$/);
            }
        });

        it('gives 404 for a movie that does not exist', async () => {
            const res = await request(app).get('/movies/9999999');
            expect(res.statusCode).toBe(404);
        });

        it('gives 400 for a non-numeric id', async () => {
            const res = await request(app).get('/movies/abc');
            expect(res.statusCode).toBe(400);
        });
    });

    // --- Movies By Year ---
    describe('GET /movies/year/:year', () => {
        it('returns movies from that year', async () => {
            const res = await request(app).get('/movies/year/2016');
            expect(res.statusCode).toBe(200);
            expect(res.body).toHaveProperty('data');
            expect(Array.isArray(res.body.data)).toBe(true);
        });

        it('paginates at 50 per page', async () => {
            const res = await request(app).get('/movies/year/2016?page=1');
            expect(res.body.data.length).toBeLessThanOrEqual(50);
            expect(res.body).toHaveProperty('currentPage', 1);
        });

        it('sorts ascending by default', async () => {
            const res = await request(app).get('/movies/year/2016');
            const dates = res.body.data.map(m => m.releaseDate);
            for (let i = 1; i < dates.length; i++) {
                expect(dates[i] >= dates[i - 1]).toBe(true);
            }
        });

        it('can sort descending', async () => {
            const res = await request(app).get('/movies/year/2016?sort=desc');
            const dates = res.body.data.map(m => m.releaseDate);
            for (let i = 1; i < dates.length; i++) {
                expect(dates[i] <= dates[i - 1]).toBe(true);
            }
        });

        it('has the right columns', async () => {
            const res = await request(app).get('/movies/year/2016');
            if (res.body.data.length > 0) {
                const movie = res.body.data[0];
                expect(movie).toHaveProperty('imdbId');
                expect(movie).toHaveProperty('title');
                expect(movie).toHaveProperty('genres');
                expect(movie).toHaveProperty('releaseDate');
                expect(movie).toHaveProperty('budget');
            }
        });

        it('rejects bad year format', async () => {
            const res = await request(app).get('/movies/year/abc');
            expect(res.statusCode).toBe(400);
        });
    });

    // --- Movies By Genre ---
    describe('GET /movies/genre/:genre', () => {
        it('returns movies matching the genre', async () => {
            const res = await request(app).get('/movies/genre/Comedy');
            expect(res.statusCode).toBe(200);
            expect(res.body).toHaveProperty('data');
            expect(Array.isArray(res.body.data)).toBe(true);
        });

        it('paginates at 50 per page', async () => {
            const res = await request(app).get('/movies/genre/Comedy?page=1');
            expect(res.body.data.length).toBeLessThanOrEqual(50);
            expect(res.body).toHaveProperty('currentPage', 1);
        });

        it('has the right columns', async () => {
            const res = await request(app).get('/movies/genre/Comedy');
            if (res.body.data.length > 0) {
                const movie = res.body.data[0];
                expect(movie).toHaveProperty('imdbId');
                expect(movie).toHaveProperty('title');
                expect(movie).toHaveProperty('genres');
                expect(movie).toHaveProperty('releaseDate');
                expect(movie).toHaveProperty('budget');
            }
        });

        it('only returns movies that actually have that genre', async () => {
            const res = await request(app).get('/movies/genre/Comedy');
            res.body.data.forEach(movie => {
                expect(movie.genres.toLowerCase()).toContain('comedy');
            });
        });
    });

    // --- Edge Cases ---
    describe('misc', () => {
        it('returns 404 for unknown routes', async () => {
            const res = await request(app).get('/unknown');
            expect(res.statusCode).toBe(404);
        });

        it('health check works', async () => {
            const res = await request(app).get('/');
            expect(res.statusCode).toBe(200);
            expect(res.body.status).toBe('ok');
        });
    });
});
