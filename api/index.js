if (!process.env.VERCEL) {
    require('dotenv').config();
}

module.exports = require('../src/app');
