const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
    name: {
        required: true,
        type: String
    },
    email: {
        required: true,
        type: String
    },
    password: {
        required: true,
        type: String
    },
    gender: {
        required: true,
        type: String,
        enum: ["Male", "Female"]
    },
    admin: {
        type: Boolean,
        default: false
    },
    married: {
        type: Boolean,
        required: true
    },
    kyc: {
        type: mongoose.Types.ObjectId,
        ref: "kyc"
    },
    listOfPosts: [{
        type: mongoose.Types.ObjectId,
        ref: "post"
    }],
    books: [{
        type: mongoose.Types.ObjectId,
        ref: "book"
    }]
}, {timestamps: true});

const userModel = mongoose.model("user", userSchema);

module.exports = userModel;