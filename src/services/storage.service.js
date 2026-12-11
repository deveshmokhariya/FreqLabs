const { ImageKit } = require("@imagekit/nodejs");

let imageKitClient = null;

function getImageKitClient() {
    if (!process.env.IMAGEKIT_PRIVATE_KEY) {
        throw new Error("IMAGEKIT_PRIVATE_KEY environment variable is not defined");
    }
    if (!imageKitClient) {
        imageKitClient = new ImageKit({
            privateKey: process.env.IMAGEKIT_PRIVATE_KEY,
        });
    }
    return imageKitClient;
}

async function uploadFile(file, options = {}) {
    const result = await getImageKitClient().files.upload({
        file,
        fileName: options.fileName || ("music_" + Date.now()),
        folder: options.folder || "FreqLabs/music",
    });

    return result;
}

module.exports = { uploadFile };
