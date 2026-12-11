if (!process.env.VERCEL) {
    require('dotenv').config();
}

const app = require('./src/app');
const connectDB = require('./src/db/db');

if (require.main === module) {
    const PORT = process.env.PORT || 3000;
    connectDB().catch((err) => {
        console.error('Database startup error:', err.message);
    });
    app.listen(PORT, () => {
        console.log(`Server is running on port ${PORT}`);
    });
}

module.exports = app;
