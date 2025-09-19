import asyncHandler from "../utils/asyncHandler.js";
import ApiResponse from "../utils/api-response.js";
import ApiError from "../utils/api-error.js";
import { User } from "../models/user.model.js";
import { Task } from "../models/task.model.js";

const addTask = asyncHandler(async (req, res) => {
    const user = await User.findById(req.user?._id);

    if (!user) {
        throw new ApiError(404, "user not found");
    }

    const { title, description, status, dueDate } = req.body;

    const task = await Task.create({
        title: title,
        description: description,
        status: status,
        dueDate: dueDate,
        user: user._id,
    });

    return res.status(201).json(
        new ApiResponse(
            201,
            {
                success: true,
                task: task,
            },
            "task is added successfully",
        ),
    );
});

const getAllTasks = asyncHandler(async (req, res) => {
    const tasks = await Task.find({ user: req.user?._id });

    if (tasks.length === 0) {
        throw new ApiError(404, "User have no tasks in queue");
    }

    return res
        .status(200)
        .json(
            new ApiResponse(
                200,
                { success: true, tasks: tasks },
                "successfully retrieved all the tasks user have.",
            ),
        );
});


export { addTask, getAllTasks };
