import asyncHandler from "../utils/api-response.js";
import ApiResponse from "../utils/api-response.js";
import ApiError from "../utils/api-error.js";
import {
    sendEmail,
    emailVerificationMailgenContent,
    forgotPasswordMailgenContent,
} from "../utils/mail.js";
import { User } from "../models/user.model.js";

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

        return { refreshToken, accessToken };
    } catch (error) {
        console.error("There's a problem generating required tokens.", error);
        throw error;
    }
};

const registerUser = asyncHandler(async (req, res) => {
    const { username, email, password } = req.body;

    const isUserExist = await User.findOne({ email });

    if (isUserExist) {
        throw new ApiError(409, "User with one of these credentials already exists");
    }

    const user = await User.create({
        username,
        email,
        password,
    });

    const { refreshToken, accessToken } = await generateAccessAndRefreshToken(user._id);

    user.refreshToken = refreshToken;
    await user.save({ validateBeforeSave: false });

    const { unHashedToken, hashedToken, tokenExpiry } = user.generateTemporaryToken();

    user.emailVerificationToken = hashedToken;
    user.emailVerificationExpiry = tokenExpiry;
    await user.save({ validateBeforeSave: false });

    const emailContent = emailVerificationMailgenContent(
        username,
        `${req.protocol}://${req.get("host")}/api/v1/verify-email/${unHashedToken}`,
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

export { registerUser };
