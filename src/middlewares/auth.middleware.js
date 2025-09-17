import { User } from "../models/user.model.js";
import jwt from "jsonwebtoken";
import ApiError from "../utils/api-error.js";
import asyncHandler from "../utils/asyncHandler.js";

export const verifyJWT = asyncHandler(async (req, res, next) => {
    const refreshToken =
        req.cookies?.refreshToken || req.header("Authorization")?.replace("Bearer ", "");

    if (!refreshToken) {
        throw new ApiError(401, "invalid or missing refresh token");
    }

    let decodedToken;
    try {
        decodedToken = jwt.verify(refreshToken, process.env.REFRESH_TOKEN_SECRET);
    } catch (error) {
        console.error("There is a problem in decoding refreshing token", error);
        throw error;
    }

    if (!decodedToken) {
        throw new ApiError(400, "invalid or missing refresh token or it isn't decoded correctly");
    }

    const user = await User.findById(decodedToken?._id).select(
        "-password -emailVerificationToken -emailVerificationExpiry",
    );

    if (!user) {
        throw new ApiError(404, "User with this refresh token not found");
    }

    req.user = user;
    next();
});
