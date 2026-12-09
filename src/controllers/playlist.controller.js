const playlistModel = require("../models/playlist.model");

async function createPlaylist(req, res) {
    try {
        const { title, description = "", musics = [], coverUri = "", isPublic = true } = req.body;
        if (!title || !title.trim()) {
            return res.status(400).json({ message: "Playlist title is required" });
        }

        const playlist = await playlistModel.create({
            title: title.trim(),
            description: description.trim(),
            owner: req.user.id,
            musics,
            coverUri,
            isPublic,
        });

        await playlist.populate("owner", "username email");
        await playlist.populate({
            path: "musics",
            select: "title uri coverUri duration genre plays likes artist",
            populate: { path: "artist", select: "username email" },
        });

        res.status(201).json({ message: "Playlist created", playlist });
    } catch (err) {
        console.error("createPlaylist error:", err);
        res.status(500).json({ message: "Failed to create playlist" });
    }
}

async function getPlaylists(req, res) {
    try {
        const playlists = await playlistModel
            .find({
                $or: [{ owner: req.user.id }, { isPublic: true }],
            })
            .sort({ updatedAt: -1 })
            .populate("owner", "username email")
            .populate({
                path: "musics",
                select: "title uri coverUri duration genre plays likes artist",
                populate: { path: "artist", select: "username email" },
            });

        res.status(200).json({ playlists });
    } catch (err) {
        console.error("getPlaylists error:", err);
        res.status(500).json({ message: "Failed to fetch playlists" });
    }
}

async function getPlaylistById(req, res) {
    try {
        const playlist = await playlistModel
            .findById(req.params.playlistId)
            .populate("owner", "username email")
            .populate({
                path: "musics",
                select: "title uri coverUri duration genre plays likes artist",
                populate: { path: "artist", select: "username email" },
            });

        if (!playlist) {
            return res.status(404).json({ message: "Playlist not found" });
        }

        if (!playlist.isPublic && playlist.owner._id.toString() !== req.user.id) {
            return res.status(403).json({ message: "Private playlist" });
        }

        res.status(200).json({ playlist });
    } catch (err) {
        console.error("getPlaylistById error:", err);
        res.status(500).json({ message: "Failed to load playlist" });
    }
}

async function updatePlaylist(req, res) {
    try {
        const playlist = await playlistModel.findById(req.params.playlistId);
        if (!playlist) {
            return res.status(404).json({ message: "Playlist not found" });
        }
        if (playlist.owner.toString() !== req.user.id) {
            return res.status(403).json({ message: "Not authorized to edit this playlist" });
        }

        const { title, description, coverUri, isPublic, musics } = req.body;
        if (typeof title === "string" && title.trim()) playlist.title = title.trim();
        if (typeof description === "string") playlist.description = description.trim();
        if (typeof coverUri === "string") playlist.coverUri = coverUri.trim();
        if (typeof isPublic === "boolean") playlist.isPublic = isPublic;
        if (Array.isArray(musics)) playlist.musics = musics;

        await playlist.save();
        await playlist.populate("owner", "username email");
        await playlist.populate({
            path: "musics",
            select: "title uri coverUri duration genre plays likes artist",
            populate: { path: "artist", select: "username email" },
        });

        res.status(200).json({ message: "Playlist updated", playlist });
    } catch (err) {
        console.error("updatePlaylist error:", err);
        res.status(500).json({ message: "Failed to update playlist" });
    }
}

async function addTrackToPlaylist(req, res) {
    try {
        const { musicId } = req.body;
        const playlist = await playlistModel.findById(req.params.playlistId);
        if (!playlist) {
            return res.status(404).json({ message: "Playlist not found" });
        }
        if (playlist.owner.toString() !== req.user.id) {
            return res.status(403).json({ message: "Not authorized" });
        }

        if (!playlist.musics.some((id) => id.toString() === musicId)) {
            playlist.musics.push(musicId);
            await playlist.save();
        }

        await playlist.populate("owner", "username email");
        await playlist.populate({
            path: "musics",
            select: "title uri coverUri duration genre plays likes artist",
            populate: { path: "artist", select: "username email" },
        });

        res.status(200).json({ message: "Track added to playlist", playlist });
    } catch (err) {
        console.error("addTrackToPlaylist error:", err);
        res.status(500).json({ message: "Failed to add track" });
    }
}

async function removeTrackFromPlaylist(req, res) {
    try {
        const { playlistId, musicId } = req.params;
        const playlist = await playlistModel.findById(playlistId);
        if (!playlist) {
            return res.status(404).json({ message: "Playlist not found" });
        }
        if (playlist.owner.toString() !== req.user.id) {
            return res.status(403).json({ message: "Not authorized" });
        }

        playlist.musics = playlist.musics.filter((id) => id.toString() !== musicId);
        await playlist.save();

        await playlist.populate("owner", "username email");
        await playlist.populate({
            path: "musics",
            select: "title uri coverUri duration genre plays likes artist",
            populate: { path: "artist", select: "username email" },
        });

        res.status(200).json({ message: "Track removed", playlist });
    } catch (err) {
        console.error("removeTrackFromPlaylist error:", err);
        res.status(500).json({ message: "Failed to remove track" });
    }
}

async function deletePlaylist(req, res) {
    try {
        const playlist = await playlistModel.findById(req.params.playlistId);
        if (!playlist) {
            return res.status(404).json({ message: "Playlist not found" });
        }
        if (playlist.owner.toString() !== req.user.id) {
            return res.status(403).json({ message: "Not authorized" });
        }

        await playlistModel.findByIdAndDelete(req.params.playlistId);
        res.status(200).json({ message: "Playlist deleted" });
    } catch (err) {
        console.error("deletePlaylist error:", err);
        res.status(500).json({ message: "Failed to delete playlist" });
    }
}

module.exports = {
    createPlaylist,
    getPlaylists,
    getPlaylistById,
    updatePlaylist,
    addTrackToPlaylist,
    removeTrackFromPlaylist,
    deletePlaylist,
};
