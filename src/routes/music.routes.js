const express = require("express");
const musicController = require("../controllers/music.controller");
const multer = require("multer");
const authMiddleware = require("../middlewares/auth.middleware");



const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 50 * 1024 * 1024 },
});

const router = express.Router();

router.post(
    "/upload",
    authMiddleware.authArtist,
    upload.fields([
        { name: "music", maxCount: 1 },
        { name: "cover", maxCount: 1 },
    ]),
    musicController.createMusic
);

router.post("/album", authMiddleware.authArtist, musicController.createAlbum);

router.get("/my", authMiddleware.authArtist, musicController.getMyUploads);

router.get("/", authMiddleware.authUser, musicController.getAllMusics);

router.get("/albums", authMiddleware.authUser, musicController.getAllAlbums);

router.get("/albums/:albumId", authMiddleware.authUser, musicController.getAlbumById);

router.post("/:musicId/like", authMiddleware.authUser, musicController.toggleLikeMusic);

router.post("/:musicId/play", authMiddleware.authUser, musicController.recordPlay);

router.patch("/albums/:albumId", authMiddleware.authArtist, musicController.updateAlbum);

router.delete("/albums/:albumId", authMiddleware.authArtist, musicController.deleteAlbum);

router.patch("/:musicId", authMiddleware.authArtist, musicController.updateMusic);

router.delete("/:musicId", authMiddleware.authArtist, musicController.deleteMusic);

module.exports = router;
