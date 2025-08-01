const express = require("express");
const { createUser, getUsers, getUser, updateUser, deleteUser, loginUser } = require("../controllers/user.controller");
const route = express.Router();

route.get("/get-users", getUsers);
route.get("/get-user", getUser);

route.post("/create-user", createUser);
route.post("/login-user", loginUser);

route.put("/update-user", updateUser);

route.delete("/delete-user", deleteUser);

module.exports = route;