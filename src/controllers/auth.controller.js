import asyncHandler from "../utils/asyncHandler.js";
import ApiResponse from "../utils/api-response.js";
import ApiError from "../utils/api-error.js";
import {
    sendEmail,
    emailVerificationMailgenContent,
    forgotPasswordMailgenContent,
} from "../utils/mail.js";
import { User } from "../models/user.model.js";
import jwt from "jsonwebtoken";
import crypto from "crypto";

const generateAccessAndRefreshToken = async function (userID) {
    try {
        const user = await User.findById(userID);
        if (!user) {
            throw new ApiError(
                404,
                "There's a problem generating required tokens, check if user ID is invalid",
            );
        }

        const accessToken = user.generateAccessToken();
        const refreshToken = user.generateRefreshToken();

        user.refreshToken = refreshToken;
        await user.save({ validateBeforeSave: false });

        return { refreshToken, accessToken };
    } catch (error) {
        console.error("There's a problem generating required tokens.", error);
        throw error;
    }
};

const registerUser = asyncHandler(async (req, res) => {
    const { username, email, password } = req.body;

    const isUserExist = await User.findOne({
        $or: [{ username }, { email }],
    });

    if (isUserExist) {
        throw new ApiError(409, "User with one of these credentials already exists");
    }

    const user = await User.create({
        username,
        email,
        password,
    });

    const { refreshToken, accessToken } = await generateAccessAndRefreshToken(user?._id);

    const { unHashedToken, hashedToken, tokenExpiry } = user.generateTemporaryToken();

    user.emailVerificationToken = hashedToken;
    user.emailVerificationExpiry = tokenExpiry;
    await user.save({ validateBeforeSave: false });

    const emailContent = emailVerificationMailgenContent(
        username,
        `${req.protocol}://${req.get("host")}/api/v1/auth/verify-email/${unHashedToken}`,
    );

    const options = {
        email: email,
        subject: "Email verification",
        mailgenContent: emailContent,
    };

    await sendEmail(options);

    return res.status(200).json(
        new ApiResponse(
            200,
            {
                email: email,
                success: true,
                accessToken: accessToken,
            },
            "User registered successfully, Email verification mail has been sent to your mail ID",
        ),
    );
});

const userLogin = asyncHandler(async (req, res) => {
    const { username, password } = req.body;

    const user = await User.findOne({ username });

    if (!user) {
        throw new ApiError(404, "Invalid credentials, user not found.");
    }

    const isPasswordValid = await user.isPasswordCorrect(password);

    if (!isPasswordValid) {
        throw new ApiError(401, "wrong password");
    }

    const { refreshToken, accessToken } = await generateAccessAndRefreshToken(user?._id);

    const options = {
        httpOnly: true,
        secure: true,
    };

    const loggedInUser = await User.findById(user?._id).select(
        "-password -emailVerificationExpiry -emailVerificationToken -refreshToken -forgotPasswordToken -forgotPasswordExpriy",
    );

    return res
        .status(200)
        .cookie("accessToken", accessToken, options)
        .cookie("refreshToken", refreshToken, options)
        .json(
            new ApiResponse(
                200,
                {
                    user: loggedInUser,
                    accessToken,
                    refreshToken,
                },
                "user logged in successfully",
            ),
        );
});

const refreshAccessToken = asyncHandler(async (req, res) => {
    const incomingToken =
        req.cookies?.refreshToken || req.header("Authorization")?.replace("Bearer ", "");

    if (!incomingToken) {
        throw new ApiError(400, "invalid refresh token");
    }

    const decodedToken = jwt.verify(incomingToken, process.env.REFRESH_TOKEN_SECRET);

    if (!decodedToken) {
        throw new ApiError(400, "there is an error decoding refresh token");
    }

    const user = await User.findById(decodedToken?._id);

    if (!user) {
        throw new ApiError(404, "user with this token not found");
    }

    if (incomingToken !== user.refreshToken) {
        throw new ApiError(400, "Refresh token is expired or already used");
    }

    const { refreshToken, accessToken } = await generateAccessAndRefreshToken(user?._id);

    const options = {
        httpOnly: true,
        secure: true,
    };

    return res
        .status(200)
        .cookie("accessToken", accessToken, options)
        .cookie("refreshToken", refreshToken, options)
        .json(
            new ApiResponse(
                200,
                {
                    accessToken,
                    refreshToken,
                    success: true,
                },
                "access token refreshed successfully",
            ),
        );
});

const logoutUser = asyncHandler(async (req, res) => {
    const user = await User.findById(req.user._id);

    if (!user) {
        throw new ApiError(404, "user not found");
    }

    user.refreshToken = null;
    await user.save({ validateBeforeSave: false });

    const options = {
        httpOnly: true,
        secure: true,
    };

    return res
        .status(200)
        .clearCookie("accessToken", options)
        .clearCookie("refreshToken", options)
        .json(new ApiResponse(200, { success: true }, "user logged out successfully"));
});

const verifyEmail = asyncHandler(async (req, res) => {
    const incomingToken = req.params?.token;

    if (!incomingToken) {
        throw new ApiError(400, "invalid or missing token");
    }

    console.log(incomingToken);

    const hashedIncomingToken = crypto.createHash("sha256").update(incomingToken).digest("hex");

    const user = await User.findOne({
        emailVerificationToken: hashedIncomingToken,
        emailVerificationExpiry: { $gt: Date.now() },
    });

    if (!user) {
        throw new ApiError(404, "User not found");
    }

    user.isEmailVerified = true;
    user.emailVerificationToken = null;
    user.emailVerificationExpiry = null;
    await user.save({ validateBeforeSave: false });

    return res
        .status(200)
        .json(new ApiResponse(200, { success: true }, "email is verified successfully"));
});

const forgotPassword = asyncHandler(async (req, res) => {
    const { email } = req.body;

    if (!email) {
        throw new ApiError(400, "invalid or missing email");
    }

    const user = await User.findOne({ email });

    if (!user) {
        throw new ApiError(404, "User not found");
    }

    const { unHashedToken, hashedToken, tokenExpiry } = user.generateTemporaryToken();

    user.forgotPasswordToken = hashedToken;
    user.forgotPasswordExpiry = tokenExpiry;
    await user.save({ validateBeforeSave: false });

    const emailContent = forgotPasswordMailgenContent(
        user.username,
        `${req.protocol}://${req.get("host")}/api/v1/auth/reset-forgot-password/${unHashedToken}`,
    );

    const options = {
        email: email,
        subject: "forgot password",
        mailgenContent: emailContent,
    };

    await sendEmail(options);

    return res
        .status(200)
        .json(
            new ApiResponse(
                200,
                { success: true },
                "forgot password email has been sent to your email ID",
            ),
        );
});

const resetForgotPassword = asyncHandler(async (req, res) => {
    const incomingToken = req.params?.token;

    if (!incomingToken) {
        throw new ApiError(400, "invalid or missing token");
    }

    const hashedIncomingToken = crypto.createHash("sha256").update(incomingToken).digest("hex");

    const user = await User.findOne({
        forgotPasswordToken: hashedIncomingToken,
        forgotPasswordExpiry: { $gt: Date.now() },
    });

    if (!user) {
        throw new ApiError(404, "user not found");
    }

    const { password } = req.body;

    if (!password) {
        throw new ApiError(400, "Invalid or missing new password");
    }

    user.password = password;
    user.forgotPasswordToken = null;
    user.forgotPasswordExpiry = null;
    await user.save({ validateBeforeSave: false });

    return res
        .status(200)
        .json(new ApiResponse(200, { success: true }, "Your password successfully resetted"));
});

const changeCurrentPassword = asyncHandler(async (req, res) => {
    const userID = req.user?._id;

    if (!userID) {
        throw new ApiError(400, "invalid user ID");
    }

    const user = await User.findById(userID);

    if (!user) {
        throw new ApiError(404, "user not found");
    }

    const { oldPassword, newPassword } = req.body;

    if (!oldPassword || !newPassword) {
        throw new ApiError(400, "old and new password are required");
    }

    const isPasswordValid = await user.isPasswordCorrect(oldPassword);

    if (!isPasswordValid) {
        throw new ApiError(400, "invalid old password");
    }

    user.password = newPassword;
    await user.save({ validateBeforeSave: false });

    return res
        .status(200)
        .json(new ApiResponse(200, { success: true }, "Your password change successfully"));
});

const getCurrentUser = asyncHandler(async (req, res) => {
    return res.status(200).json(new ApiResponse(200, { user: req.user }, "successful"));
});

const updateUserProfile = asyncHandler(async (req, res) => {
    const userID = req.user?._id;

    if (!userID) {
        throw new ApiError(400, "invalid user ID");
    }

    const user = await User.findById(userID);

    if (!user) {
        throw new ApiError(404, "user not found");
    }

    const { username, email } = req.body;

    let extraMsg;
    if (email && email !== user.email) {
        const { unHashedToken, hashedToken, tokenExpiry } = user.generateTemporaryToken();

        user.email = email;
        user.isEmailVerified = false;
        user.emailVerificationToken = hashedToken;
        user.emailVerificationExpiry = tokenExpiry;

        const emailContent = emailVerificationMailgenContent(
            username,
            `${req.protocol}://${req.get("host")}/api/v1/auth/verify-email/${unHashedToken}`,
        );

        const options = {
            email: email,
            subject: "Email verification",
            mailgenContent: emailContent,
        };

        await sendEmail(options);
        extraMsg = "Email verification mail has been sent to your email ID, verify your email";
    }

    if (username) user.username = username;
    await user.save({ validateBeforeSave: false });

    return res.status(200).json(
        new ApiResponse(
            200,
            {
                success: true,
                username: user.username,
                email: user.email,
            },
            `Profile updated successfully.${extraMsg}`,
        ),
    );
});

const resendEmailVerification = asyncHandler(async (req, res) => {
    const userID = req.user?._id;

    if (!userID) {
        throw new ApiError(400, "invalid or missing user ID");
    }

    const user = await User.findById(userID);

    if (!user) {
        throw new ApiError(404, "user not found");
    }

    if (user.isEmailVerified === true) {
        return res
            .status(200)
            .json(new ApiResponse(200, { isEmailVerified: true }, "email is already verified"));
    }

    const { unHashedToken, hashedToken, tokenExpiry } = user.generateTemporaryToken();

    user.emailVerificationToken = hashedToken;
    user.emailVerificationExpiry = tokenExpiry;
    await user.save({ validateBeforeSave: false });

    const emailContent = emailVerificationMailgenContent(
        user.username,
        `${req.protocol}://${req.get("host")}/api/v1/auth/verify-email/${unHashedToken}`,
    );

    const options = {
        email: user.email,
        subject: "Email verification",
        mailgenContent: emailContent,
    };

    await sendEmail(options);

    return res.status(200).json(
        new ApiResponse(
            200,
            {
                success: true,
                emailSent: true,
            },
            "email verification email has been sent to your email ID",
        ),
    );
});

const deleteUserAccount = asyncHandler(async (req, res) => {
    const userID = req.user?._id;

    if (!userID) {
        throw new ApiError(400, "invalid or missing user ID");
    }

    const deletedUser = await User.findByIdAndDelete(userID);

    if (!deletedUser) {
        throw new ApiError(404, "user not found");
    }

    const options = {
        httpOnly: true,
        secure: true,
    };

    return res
        .status(200)
        .clearCookie("accessToken", options)
        .clearCookie("refreshToken", options)
        .json(new ApiResponse(200, { success: true }, "User account deleted successfully"));
});

export {
    registerUser,
    userLogin,
    refreshAccessToken,
    logoutUser,
    verifyEmail,
    forgotPassword,
    resetForgotPassword,
    changeCurrentPassword,
    getCurrentUser,
    updateUserProfile,
    resendEmailVerification,
    deleteUserAccount,
};
