import { Router } from "express";
import {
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
    deleteUserAccount
} from "../controllers/auth.controller.js";
import {
    userSignUpValidator,
    userLoginValidator,
    forgotPasswordValidator,
    resetForgotPasswordValidator,
    changeCurrentPasswordValidator,
    updateUserProfileValidator,
} from "../validators/userValidators.validator.js";
import validate from "../middlewares/validators.middleware.js";
import { verifyJWT } from "../middlewares/auth.middleware.js";

const router = Router();

router.route("/register-user").post(userSignUpValidator(), validate, registerUser);
router.route("/login-user").post(userLoginValidator(), validate, userLogin);
router.route("/refresh-access-token").post(refreshAccessToken);
router.route("/logout-user").post(verifyJWT, logoutUser);
router.route("/forgot-password").post(forgotPasswordValidator(), validate, forgotPassword);
router
    .route("/reset-forgot-password/:token")
    .post(resetForgotPasswordValidator(), validate, resetForgotPassword);
router
    .route("/change-current-password")
    .post(verifyJWT, changeCurrentPasswordValidator(), validate, changeCurrentPassword);
router
    .route("/update-user-profle")
    .post(verifyJWT, updateUserProfileValidator(), validate, updateUserProfile);
router.route("/resend-email-verfication").post(verifyJWT, resendEmailVerification);

router.route("/verify-email/:token").get(verifyEmail);
router.route("/get-current-user").get(verifyJWT, getCurrentUser);

router.route("/delete-user-account").delete(verifyJWT, deleteUserAccount)

export default router;
