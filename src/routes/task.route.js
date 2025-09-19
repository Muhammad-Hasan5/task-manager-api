import { Router } from "express";
import { verifyJWT } from "../middlewares/auth.middleware.js";
import validate from "../middlewares/validators.middleware.js";
import {
    addTask,
    getAllTasks,
    getTaskByID,
    updateTask,
    deleteTask,
} from "../controllers/tasks.controller.js";
import { addTaskValidator, updateTaskValidator } from "../validators/taskValidators.validator.js";

const router = Router();

router.route("/add-task").post(verifyJWT, addTaskValidator(), validate, addTask);
router.route("/get-all-tasks").get(verifyJWT, getAllTasks);
router.route("/get-task/:id").get(verifyJWT, getTaskByID);
router.route("/update-task/:id").put(verifyJWT, updateTaskValidator(), validate, updateTask);
router.route("/delete-task/:id").delete(verifyJWT, deleteTask);

export default router;
