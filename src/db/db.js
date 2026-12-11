const mongoose = require('mongoose');

let cachedPromise = null;

async function connectDB() {
    if (mongoose.connection.readyState === 1) {
        return mongoose.connection;
    }

    if (!process.env.MONGO_URI) {
        throw new Error('MONGO_URI environment variable is not defined');
    }

    if (!cachedPromise) {
        cachedPromise = mongoose
            .connect(process.env.MONGO_URI)
            .then((m) => {
                console.log('Connected to database');
                return m.connection;
            })
            .catch((err) => {
                cachedPromise = null;
                console.error('Error connecting to database:', err);
                throw err;
            });
    }

    return cachedPromise;
}

module.exports = connectDB;
