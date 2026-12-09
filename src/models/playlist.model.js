const mongoose = require("mongoose");

const playlistSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: true,
            trim: true,
        },
        description: {
            type: String,
            default: "",
            trim: true,
        },
        owner: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "user",
            required: true,
        },
        musics: [
            {
                type: mongoose.Schema.Types.ObjectId,
                ref: "music",
            },
        ],
        coverUri: {
            type: String,
            default: "",
        },
        isPublic: {
            type: Boolean,
            default: true,
        },
    },
    { timestamps: true }
);

const playlistModel = mongoose.model("playlist", playlistSchema);

module.exports = playlistModel;
