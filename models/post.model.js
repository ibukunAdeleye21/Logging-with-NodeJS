const mongoose = require("mongoose");

const postSchema = new mongoose.Schema({
    title: {
        required: true,
        type: String
    },
    description: {
        required: true,
        type: String
    }, 
    previewPix: {
        required: true,
        type: String
    },
    detailedPix: {
        required: true,
        type: String
    },
    creator: {
        type: mongoose.Types.ObjectId,
        required: true,
        ref: "user"
    }
}, {timestamps: true});

const postModel = mongoose.model("post", postSchema);

module.exports = postModel;