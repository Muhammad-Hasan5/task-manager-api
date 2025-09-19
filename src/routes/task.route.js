import { Router } from "express";
import { verifyJWT } from "../middlewares/auth.middleware.js";
import validate from "../middlewares/validators.middleware.js";
import { addTask, getAllTasks } from "../controllers/tasks.controller.js";
import { addTaskValidator } from "../validators/taskValidators.validator.js";

const router = Router();

router.route("/add-task").post(verifyJWT, addTaskValidator(), validate, addTask);
router.route("/get-all-tasks").get(verifyJWT, getAllTasks);
export default router;
