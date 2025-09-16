import { Router } from "express";
import { registerUser } from "../controllers/auth.controller.js";
import { userSignUpValidator } from "../validators/userValidators.validator.js";
import validate from "../middlewares/validators.middleware.js";

const router = Router();

router.route("/register-user").post(userSignUpValidator(), validate, registerUser);

export default router;
