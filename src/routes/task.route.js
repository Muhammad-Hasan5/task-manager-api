import { Router } from "express";
import { verifyJWT } from "../middlewares/auth.middleware.js";
import validate from "../middlewares/validators.middleware.js";
import { addTask } from "../controllers/tasks.controller.js";
import { addTaskValidator } from "../validators/taskValidators.validator.js";

const router = Router();

router.route("/add-task").post(verifyJWT, addTaskValidator(), validate, addTask);

export default router;
