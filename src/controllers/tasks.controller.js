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

const getTaskByID = asyncHandler(async (req, res) => {
    const taskID = req.params.id;

    if (!taskID) {
        throw new ApiError(404, "ID not found or invalid");
    }

    const task = await Task.findOne({ _id: taskID, user: req.user?._id });

    if (!task) {
        throw new ApiError(404, "task with this id not found");
    }

    return res
        .status(200)
        .json(new ApiResponse(200, { success: true, task: task }, "task found successfully"));
});

const updateTask = asyncHandler(async (req, res) => {
    const taskID = req.params.id;

    if (!taskID) {
        throw new ApiError(400, "invalid task id");
    }

    const task = await Task.findOne({ _id: taskID, user: req.user?._id });

    if (!task) {
        throw new ApiError(404, "task not found");
    }

    const { title, description, status, dueDate } = req.body;

    if (title) task.title = title;
    if (description) task.description = description;
    if (status) task.status = status;
    if (dueDate) task.dueDate = dueDate;
    await task.save();

    return res
        .status(200)
        .json(new ApiResponse(200, { success: true, task }, "task updated successfully"));
});

const deleteTask = asyncHandler(async (req, res) => {
    const taskID = req.params.id;

    if (!taskID) {
        throw new ApiError(400, "invalid or missing task ID");
    }

    const task = await Task.findOneAndDelete({ _id: taskID, user: req.user._id });

    if (!task) {
        throw new ApiError(404, "task not found");
    }

    return res
        .status(200)
        .json(
            new ApiResponse(
                200,
                { success: true, taskDeleted: task },
                "task is deleted successfully",
            ),
        );
});

export { addTask, getAllTasks, getTaskByID, updateTask, deleteTask };
