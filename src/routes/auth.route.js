import { Router } from "express";
import {
    registerUser,
    userLogin,
    refreshAccessToken,
    logoutUser,
    verifyEmail,
    forgotPassword,
} from "../controllers/auth.controller.js";
import {
    userSignUpValidator,
    userLoginValidator,
    forgotPasswordValidator,
} from "../validators/userValidators.validator.js";
import validate from "../middlewares/validators.middleware.js";
import { verifyJWT } from "../middlewares/auth.middleware.js";

const router = Router();

router.route("/register-user").post(userSignUpValidator(), validate, registerUser);
router.route("/login-user").post(userLoginValidator(), validate, userLogin);
router.route("/refresh-access-token").post(refreshAccessToken);
router.route("/logout-user").post(verifyJWT, logoutUser);
router.route("/forgot-password/:token").post(forgotPasswordValidator(), validate, forgotPassword);


router.route("/verify-email/:token").get(verifyEmail);


export default router;
