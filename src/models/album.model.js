const mongoose = require("mongoose");



const albumSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true,
    },
    musics: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'music',
    }],
    artist: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'user',
        required: true,
    },
    coverUri: {
        type: String,
        default: '',
    },
    description: {
        type: String,
        default: '',
    },
    genre: {
        type: String,
        default: 'Album',
    },
}, { timestamps: true });

const albumModel = mongoose.model('album', albumSchema);

module.exports = albumModel;