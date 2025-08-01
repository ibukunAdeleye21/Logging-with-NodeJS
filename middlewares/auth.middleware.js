const jwt = require("jsonwebtoken");
const logger = require("../utils/logger");

const authentication = async (req, res, next) => {
    const {token} = req.cookies;

    if (!token)
    {
        logger.warn("Please login");
        return res.status(401).json({message: "Please login to create post"});
    }

    logger.debug("Verifying token...")
    jwt.verify(token, process.env.JWT_SECRET, (error, payload) => {
        if (error)
        {
            logger.warn("Session expired");
            return res.status(401).json({message: "Session expired"});
        };
        req.user = {userId: payload.userId};
        next();
    });
}

module.exports = authentication;