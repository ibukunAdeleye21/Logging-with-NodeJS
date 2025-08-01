const mongoose = require("mongoose");

const bookSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true
    },
    url: {
        type: String,
        required: true
    },
    author: [{
        type: mongoose.Types.ObjectId,
        ref: "user",
        required: true
    }]
}, {timestamps: true});

const bookModel = mongoose.model("book", bookSchema);

module.exports = bookModel;