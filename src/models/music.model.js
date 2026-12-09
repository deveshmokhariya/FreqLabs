const mongoose = require("mongoose");

const musicSchema = new mongoose.Schema({
    uri: {
        type: String,
        required: true,
    },

    title: {
        type: String,
        required: true,
    },

    artist: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'user',
        required: true,
    },

    coverUri: {
        type: String,
        default: '',
    },

    genre: {
        type: String,
        default: 'Electronic',
    },

    duration: {
        type: Number,
        default: 0,
    },

    plays: {
        type: Number,
        default: 0,
    },

    likes: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'user',
    }],

}, { timestamps: true })

const musicModel = mongoose.model('music', musicSchema);

module.exports = musicModel;