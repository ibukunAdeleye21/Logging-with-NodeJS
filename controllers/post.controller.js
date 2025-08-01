const postModel = require("../models/post.model");
const userModel = require("../models/user.model");
const mongoose = require("mongoose");
const logger = require("../utils/logger");
const jwt = require("jsonwebtoken");
const cloudinary = require("../utils/cloudinary");
const fs = require("fs/promises");

const createPost = async (req, res) => {
    logger.info("Incoming request to create a post");

    const body = req.body;
    const file = req.files;
    const {userId} = req.user;

    // validate userId
    if (!mongoose.Types.ObjectId.isValid(userId)) {
        logger.warn("UserId is not valid");
        return res.status(400).json({ message: "Please provide a valid userId" });
    }

    logger.debug(`Validated userId: ${userId}`);
    
    // check if userId exist
    const userIdExist = await userModel.findById(userId);

    if (!userIdExist) {
        logger.warn("UserID not found in DB");
        return res.status(404).json({ message: "UserId not found" });
    }

    try {
        logger.debug("Uploading to cloudinary...")
        const previewPixUploadResponse = await cloudinary.uploader.upload(file["previewPix"][0].path);
        const detailedPixUploadResponse = await cloudinary.uploader.upload(file["detailedPix"][0].path);

        logger.info("Uploaded to cloudinary successful");

        // append the uploaded file to the body
        logger.debug("Append the uploaded file to the body...");
        body["previewPix"] = previewPixUploadResponse.secure_url;
        body["detailedPix"] = detailedPixUploadResponse.secure_url;

        logger.info("Successfully appended the uploaded file to the body");

        // create post
        logger.debug("Creating Post...");
        const newPost = new postModel({creator: userId, ...body});

        const savedPost = await newPost.save();
        logger.info(`Post saved successfully in the database with ID: ${savedPost._id}`);

        // modify the user
        logger.debug("Modify the User...");
        await userModel.findByIdAndUpdate(userId, {$push: {posts: savedPost._id}}, {new: true});
        logger.info(`User with ID: ${userId} successfully modified`);

        logger.debug("Unlink file path...");
        await fs.unlink(file["previewPix"][0].path);
        await fs.unlink(file["detailedPix"][0].path)

        logger.info("Successful unlinking");

        logger.info(`Post created successfully with ID: ${savedPost._id}`)
        return res.status(201).json({message: "Post created successfully"});
    } catch (error) {
        logger.error(`Error creating post: ${error.message}`);
        return res.status(500).json({ message: "Create post failed" });
    }
}

const createSinglePost = async (req, res) => {
    const file = req.file;
    const body = req.body;
    console.log(file);
    console.log(body);
}

const createMultiplePost = async (req, res) => {
    const file = req.files;
    const body = req.body;
    console.log(file);
    console.log(body);
}

module.exports = {createPost, createSinglePost, createMultiplePost};