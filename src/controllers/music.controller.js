const musicModel = require("../models/music.model");
const { uploadFile } = require("../services/storage.service");
const albumModel = require("../models/album.model");
const userModel = require("../models/user.model");

async function createMusic(req, res) {
    try {
        const { title, genre = "Electronic", duration = 0, coverUri = "" } = req.body;
        const audioFile = req.file || req.files?.music?.[0];
        const coverFile = req.files?.cover?.[0];

        if (!title || !audioFile) {
            return res.status(400).json({ message: "Title and audio file are required" });
        }

        const result = await uploadFile(audioFile.buffer.toString("base64"), {
            fileName: "music_" + Date.now(),
            folder: "FreqLabs/music",
        });

        let finalCoverUri = coverUri;
        if (coverFile) {
            const coverResult = await uploadFile(coverFile.buffer.toString("base64"), {
                fileName: "cover_" + Date.now(),
                folder: "FreqLabs/covers",
            });
            finalCoverUri = coverResult.url;
        }

        const music = await musicModel.create({
            uri: result.url,
            title: title.trim(),
            artist: req.user.id,
            coverUri: finalCoverUri,
            genre,
            duration: Number(duration) || 0,
        });

        await music.populate("artist", "username email");

        res.status(201).json({
            message: "Music created successfully",
            music: {
                _id: music._id,
                id: music._id,
                uri: music.uri,
                title: music.title,
                artist: music.artist,
                coverUri: music.coverUri,
                genre: music.genre,
                duration: music.duration,
                plays: music.plays,
                likes: music.likes,
                createdAt: music.createdAt,
            }
        });
    } catch (err) {
        console.error("createMusic error:", err);
        res.status(500).json({ message: "Failed to upload music" });
    }
}

async function createAlbum(req, res) {
    try {
        const { title, musics = [], coverUri = "", description = "", genre = "Album" } = req.body;

        if (!title) {
            return res.status(400).json({ message: "Album title is required" });
        }

        const album = await albumModel.create({
            title: title.trim(),
            artist: req.user.id,
            musics,
            coverUri,
            description,
            genre,
        });

        await album.populate("artist", "username email");
        await album.populate("musics", "title uri coverUri duration genre");

        res.status(201).json({
            message: "Album created successfully",
            album: {
                _id: album._id,
                id: album._id,
                title: album.title,
                artist: album.artist,
                musics: album.musics,
                coverUri: album.coverUri,
                description: album.description,
                genre: album.genre,
                createdAt: album.createdAt,
            }
        });
    } catch (err) {
        console.error("createAlbum error:", err);
        res.status(500).json({ message: "Failed to create album" });
    }
}

async function getAllMusics(req, res) {
    try {
        const limit = Math.min(Number(req.query.limit) || 50, 100);
        const skip = Number(req.query.skip) || 0;
        const search = (req.query.search || "").trim();
        const genre = (req.query.genre || "").trim();
        const sortParam = req.query.sort || "newest";

        const query = {};
        if (search) {
            query.title = { $regex: search, $options: "i" };
        }
        if (genre && genre !== "All") {
            query.genre = genre;
        }

        let sortObj = { createdAt: -1 };
        if (sortParam === "plays") sortObj = { plays: -1, createdAt: -1 };
        else if (sortParam === "title") sortObj = { title: 1 };

        let musics = await musicModel
            .find(query)
            .sort(sortObj)
            .limit(limit)
            .skip(skip)
            .populate("artist", "username email");

        if (sortParam === "likes") {
            musics = musics.sort((a, b) => (b.likes?.length || 0) - (a.likes?.length || 0));
        }

        res.status(200).json({
            message: "Musics fetched successfully",
            musics
        });
    } catch (err) {
        console.error("getAllMusics error:", err);
        res.status(500).json({ message: "Failed to fetch musics" });
    }
}

async function getAllAlbums(req, res) {
    try {
        const albums = await albumModel
            .find()
            .sort({ createdAt: -1 })
            .select("title artist musics coverUri description genre createdAt")
            .populate("artist", "username email")
            .populate({
                path: "musics",
                select: "title uri coverUri duration genre plays likes artist",
                populate: { path: "artist", select: "username email" }
            });

        res.status(200).json({
            message: "Albums fetched successfully",
            albums
        });
    } catch (err) {
        console.error("getAllAlbums error:", err);
        res.status(500).json({ message: "Failed to fetch albums" });
    }
}

async function getAlbumById(req, res) {
    try {
        const albumId = req.params.albumId;

        const album = await albumModel
            .findById(albumId)
            .populate("artist", "username email")
            .populate({
                path: "musics",
                select: "title uri artist coverUri duration genre plays likes",
                populate: { path: "artist", select: "username email" }
            });

        if (!album) {
            return res.status(404).json({ message: "Album not found" });
        }

        return res.status(200).json({
            message: "Album fetched successfully",
            album
        });
    } catch (err) {
        console.error("getAlbumById error:", err);
        res.status(500).json({ message: "Failed to fetch album" });
    }
}

async function getMyUploads(req, res) {
    try {
        const [musics, albums] = await Promise.all([
            musicModel.find({ artist: req.user.id }).sort({ createdAt: -1 }).populate("artist", "username email"),
            albumModel.find({ artist: req.user.id }).sort({ createdAt: -1 }).populate("artist", "username email").populate("musics", "title uri coverUri duration genre plays likes"),
        ]);

        const totalPlays = musics.reduce((acc, m) => acc + (m.plays || 0), 0);
        const totalLikes = musics.reduce((acc, m) => acc + (m.likes?.length || 0), 0);

        res.status(200).json({
            musics,
            albums,
            stats: {
                totalPlays,
                totalLikes,
                tracksCount: musics.length,
                albumsCount: albums.length,
            },
        });
    } catch (err) {
        console.error("getMyUploads error:", err);
        res.status(500).json({ message: "Failed to fetch artist uploads" });
    }
}

async function updateMusic(req, res) {
    try {
        const { musicId } = req.params;
        const music = await musicModel.findById(musicId);
        if (!music) return res.status(404).json({ message: "Track not found" });
        if (music.artist.toString() !== req.user.id) {
            return res.status(403).json({ message: "Not authorized to edit this track" });
        }

        const { title, genre, coverUri } = req.body;
        if (typeof title === "string" && title.trim()) music.title = title.trim();
        if (typeof genre === "string" && genre.trim()) music.genre = genre.trim();
        if (typeof coverUri === "string") music.coverUri = coverUri.trim();

        await music.save();
        await music.populate("artist", "username email");
        res.status(200).json({ message: "Track updated", music });
    } catch (err) {
        console.error("updateMusic error:", err);
        res.status(500).json({ message: "Failed to update track" });
    }
}

async function updateAlbum(req, res) {
    try {
        const { albumId } = req.params;
        const album = await albumModel.findById(albumId);
        if (!album) return res.status(404).json({ message: "Album not found" });
        if (album.artist.toString() !== req.user.id) {
            return res.status(403).json({ message: "Not authorized to edit this album" });
        }

        const { title, description, genre, coverUri, musics } = req.body;
        if (typeof title === "string" && title.trim()) album.title = title.trim();
        if (typeof description === "string") album.description = description.trim();
        if (typeof genre === "string" && genre.trim()) album.genre = genre.trim();
        if (typeof coverUri === "string") album.coverUri = coverUri.trim();
        if (Array.isArray(musics)) album.musics = musics;

        await album.save();
        await album.populate("artist", "username email");
        await album.populate("musics", "title uri coverUri duration genre plays likes");
        res.status(200).json({ message: "Album updated", album });
    } catch (err) {
        console.error("updateAlbum error:", err);
        res.status(500).json({ message: "Failed to update album" });
    }
}

async function toggleLikeMusic(req, res) {
    try {
        const { musicId } = req.params;
        const userId = req.user.id;

        const music = await musicModel.findById(musicId);
        if (!music) {
            return res.status(404).json({ message: "Track not found" });
        }

        const alreadyLiked = music.likes.some((id) => id.toString() === userId);
        if (alreadyLiked) {
            music.likes = music.likes.filter((id) => id.toString() !== userId);
            await userModel.findByIdAndUpdate(userId, { $pull: { likedMusics: music._id } });
        } else {
            music.likes.push(userId);
            await userModel.findByIdAndUpdate(userId, { $addToSet: { likedMusics: music._id } });
        }
        await music.save();

        res.status(200).json({
            liked: !alreadyLiked,
            likesCount: music.likes.length,
            likes: music.likes,
        });
    } catch (err) {
        console.error("toggleLikeMusic error:", err);
        res.status(500).json({ message: "Failed to toggle like" });
    }
}

async function recordPlay(req, res) {
    try {
        const { musicId } = req.params;
        const music = await musicModel.findByIdAndUpdate(
            musicId,
            { $inc: { plays: 1 } },
            { new: true }
        );
        if (!music) {
            return res.status(404).json({ message: "Track not found" });
        }
        res.status(200).json({ plays: music.plays });
    } catch (err) {
        console.error("recordPlay error:", err);
        res.status(500).json({ message: "Failed to record play" });
    }
}

async function deleteMusic(req, res) {
    try {
        const { musicId } = req.params;
        const music = await musicModel.findById(musicId);
        if (!music) {
            return res.status(404).json({ message: "Track not found" });
        }
        if (music.artist.toString() !== req.user.id) {
            return res.status(403).json({ message: "Not authorized to delete this track" });
        }
        await albumModel.updateMany({ musics: music._id }, { $pull: { musics: music._id } });
        await musicModel.findByIdAndDelete(musicId);
        res.status(200).json({ message: "Track deleted successfully" });
    } catch (err) {
        console.error("deleteMusic error:", err);
        res.status(500).json({ message: "Failed to delete track" });
    }
}

async function deleteAlbum(req, res) {
    try {
        const { albumId } = req.params;
        const album = await albumModel.findById(albumId);
        if (!album) {
            return res.status(404).json({ message: "Album not found" });
        }
        if (album.artist.toString() !== req.user.id) {
            return res.status(403).json({ message: "Not authorized to delete this album" });
        }
        await albumModel.findByIdAndDelete(albumId);
        res.status(200).json({ message: "Album deleted successfully" });
    } catch (err) {
        console.error("deleteAlbum error:", err);
        res.status(500).json({ message: "Failed to delete album" });
    }
}

module.exports = {
    createMusic,
    createAlbum,
    getAllMusics,
    getAllAlbums,
    getAlbumById,
    getMyUploads,
    updateMusic,
    updateAlbum,
    toggleLikeMusic,
    recordPlay,
    deleteMusic,
    deleteAlbum,
};