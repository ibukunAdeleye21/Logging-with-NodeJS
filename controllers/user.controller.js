const userModel = require("../models/user.model");
const bcrypt = require("bcrypt");
const logger = require("../utils/logger");
const mongoose = require("mongoose");
const jwt = require("jsonwebtoken");
const dotenv = require("dotenv");
dotenv.config();

const createUser = async (req, res) => {
  const body = req.body;

  logger.info("Incoming request to create user");

  const { email, password, ...others } = body;

  body.email?.trim().toLowerCase();
  logger.debug(`Sanitized email: ${body.email}`);

  // check if email and password are provided
  if (!email || !password) {
    logger.warn("Missing email or password in request");
    return res.status(400).json({
      message: "Please provide either of email or password which is missing",
    });
  }

  // check if email exist in the database
  const emailExist = await userModel.findOne({ email });
  if (emailExist) {
    logger.warn(`Email already exists: ${email}`);
    return res.status(409).json({
      message:
        "The email exist. Please use another email or proceed to sign in",
    });
  }

  try {
    // hash the password
    // generate the salt
    logger.debug("Generating salt for password hashing...");
    const salt = await bcrypt.genSalt(10);
    logger.info("salt generated successfully");

    // hash the password
    logger.debug("Hashing password...");
    const hashedPassword = await bcrypt.hash(password, salt);
    logger.info("Password hashed successfully");

    const newUser = new userModel({
      email,
      password: hashedPassword,
      ...others,
    });
    const savedUser = await newUser.save();

    logger.info(`User created successfully with ID: ${savedUser._id}`);
    return res
      .status(201)
      .json({ message: "User account created successfully" });
  } catch (error) {
    logger.error(`Error creating user: ${error.message}`);
    return res.status(500).json({ message: "Create user failed" });
  }
};

const getUsers = async (req, res) => {
  try {
    logger.info("Incoming request to get all users");
    const allUser = await userModel.find();

    logger.info("Users retrieved successfully");
    return res.status(200).json(allUser);
  } catch (error) {
    logger.error(`Error getting users: ${error.message}`);
    return res.status(500).json({ message: "Get users failed" });
  }
};

const getUser = async (req, res) => {
  const { userId } = req.query;
  logger.info(`Incoming request to get user with id ${userId}`);

  try {
    if (!mongoose.Types.ObjectId.isValid(userId)) {
      logger.warn("Invalid userId format");
      return res.status(400).json({ message: "Invalid userID." });
    }

    // Get user if userId exist in the database
    logger.debug("Get user from the db");
    const getUser = await userModel.findById(userId);
    if (!getUser) {
      logger.warn(`User not found for id: ${userId}`);
      return res.status(404).json({ message: "User does not exist" });
    }

    logger.info(`User retrieved: ${getUser._id}`);
    return res.status(200).json(getUser);
  } catch (error) {
    logger.error(`Error getting user with id ${userId}: ${error.message}`);
    return res.status(500).json({ message: "Get user failed" });
  }
};

const updateUser = async (req, res) => {
  const { userId } = req.query;
  const body = req.body;

  logger.info("Incoming request to update a user");

  // check if userId is provided
  if (!userId) {
    logger.warn("UserId is not provided");
    return res.status(400).json({ message: "Please provide a valid user id" });
  }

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

  // update the user
  try {
    logger.debug(`Updating user with data: ${JSON.stringify(body)}`);

    const updatedUser = await userModel.findByIdAndUpdate(
      userId,
      { ...body },
      { new: true }
    );

    logger.info(`User updated successfully with ID: ${updatedUser._id}`);
    return res.status(200).json({ message: "User successfully updated" });
  } catch (error) {
    logger.error(`Error updating user with id ${userId}: ${error.message}`);
    return res.status(500).json({ message: "Update user failed" });
  }
};

const deleteUser = async (req, res) => {
  const { userId } = req.query;

  logger.info("Incoming request to update a user");

  // check if userId is provided
  if (!userId) {
    logger.warn("UserId is not provided");
    return res.status(400).json({ message: "Please provide a valid user id" });
  }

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
    // delete the user
    logger.debug(`Deleting user...}`);
    const deleteUser = await userModel.findByIdAndDelete(userId);

    logger.info(`User deleted successfully with ID: ${userId}`);
    return res.status(204).json({ message: "User deleted successfully" });
  } catch (error) {
    logger.error(`Error deleting user with id ${userId}: ${error.message}`);
    return res.status(500).json({ message: "Delete user failed" });
  }
};

const loginUser = async (req, res) => {
  const { email, password } = req.body;
  logger.info("Incoming request to login a user");

  // check if email and password is provided
  if (!email || !password) {
    logger.warn("Missing email or password field");
    return res
      .status(400)
      .json({ message: "Email or password is missing. Please provide" });
  }

  try {
    // get user if email exist in the database
    logger.debug("Looking for user in the DB...");
    const user = await userModel.findOne({ email });

    if (!user) {
      logger.warn("User with provided email not found");
      return res.status(404).json({ message: "Invalid email or password" });
    }

    // compare the password
    logger.debug("Comparing passwords...");
    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      logger.warn("Invalid login attempt: password mismatch");
      return res.status(401).json({ message: "Invalid email or password" });
    }

    // create a token
    logger.debug("Creating JWT token...");
    const token = jwt.sign(
      { name: user.name, userId: user._id },
      process.env.JWT_SECRET
    );

    logger.info(`User login successful: ${user._id}`);

    logger.debug("Setting auth cookie...");

    return res
      .cookie("token", token, {
        maxAge: 1000 * 60 * 60,
        secure: true,
        httpOnly: true,
      })
      .status(200)
      .json({ message: "Login successful" });
  } catch (error) {
    logger.error(`Login failed: ${error.message}`);
    return res.status(500).json({ message: "Login failed. Please try again later." });
  }
};

module.exports = {
  createUser,
  getUsers,
  getUser,
  updateUser,
  deleteUser,
  loginUser,
};
