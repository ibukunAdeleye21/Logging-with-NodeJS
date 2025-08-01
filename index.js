const express = require("express");
const mongoose = require("mongoose");
const cookieParser = require("cookie-parser");
const dotenv = require("dotenv")
const upload = require("./utils/multer");
dotenv.config();

const userRoute = require("./routes/user.route");
const postRoute = require("./routes/post.route");

const app = express();

app.use(express.json());
app.use(cookieParser());

const Port = process.env.PORT || 3000;

app.use(userRoute);
app.use(postRoute);

mongoose.connect(process.env.MONGO_URL)
    .then(() => console.log("connection was successful"))
    .catch(() => console.log("oops something went wrong"));

app.listen(Port, () => {
    console.log(`app is listening on port ${Port}`);
})