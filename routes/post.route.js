const express = require("express");
const { createPost, createSinglePost, createMultiplePost } = require("../controllers/post.controller");
const authentication = require("../middlewares/auth.middleware");
const route = express.Router();
const upload = require("../utils/multer");

const postUpload = upload.fields([
    {name: "previewPix", maxCount: 1},
    {name: "detailedPix", maxCount: 1}
]);

route.post("/create-post", authentication, postUpload, createPost);
route.post("/create-single-post", upload.single("previewPix"), createSinglePost);
route.post("/create-multiple-post", upload.array("previewPix", 2), createMultiplePost);

module.exports = route;