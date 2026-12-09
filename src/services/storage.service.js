const { ImageKit} = require("@imagekit/nodejs");

const ImageKitClient = new ImageKit({
    privateKey: process.env.IMAGEKIT_PRIVATE_KEY,
})

async function uploadFile(file, options = {}) {
    const result = await ImageKitClient.files.upload({
        file,
        fileName: options.fileName || ("music_" + Date.now()),
        folder: options.folder || "FreqLabs/music",
    })

    return result;

}

module.exports = {uploadFile};
