const express = require("express");
const authMiddleware = require("../middlewares/auth.middleware");
const playlistController = require("../controllers/playlist.controller");

const router = express.Router();

router.get("/", authMiddleware.authUser, playlistController.getPlaylists);
router.post("/", authMiddleware.authUser, playlistController.createPlaylist);
router.get("/:playlistId", authMiddleware.authUser, playlistController.getPlaylistById);
router.patch("/:playlistId", authMiddleware.authUser, playlistController.updatePlaylist);
router.post("/:playlistId/tracks", authMiddleware.authUser, playlistController.addTrackToPlaylist);
router.delete("/:playlistId/tracks/:musicId", authMiddleware.authUser, playlistController.removeTrackFromPlaylist);
router.delete("/:playlistId", authMiddleware.authUser, playlistController.deletePlaylist);

module.exports = router;
