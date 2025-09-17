import { Router } from "express";
import { registerUser, userLogin } from "../controllers/auth.controller.js";
import { userSignUpValidator, userLoginValidator } from "../validators/userValidators.validator.js";
import validate from "../middlewares/validators.middleware.js";

const router = Router();

router.route("/register-user").post(userSignUpValidator(), validate, registerUser);
router.route("/login-user").post(userLoginValidator(), validate, userLogin)

export default router;
