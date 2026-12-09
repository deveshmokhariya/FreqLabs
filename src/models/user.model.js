const mongoose = require('mongoose');


const userSchema = new mongoose.Schema({
    
    username: {
        type: String,
        required: true,
        unique: true
    },

    email: {
        type: String,
        required: true,
        unique: true
    },

    password: {
        type: String,
        required: true
    },

    role: {
        type: String,
        enum: ['user', 'artist'],
        //enum is used to specify the allowed values for the role field. In this case, it can only be either 'user' or 'artist'.
        default: 'user'
    },

    likedMusics: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'music'
    }]

}, { timestamps: true })

const userModel = mongoose.model('user', userSchema);

module.exports = userModel;