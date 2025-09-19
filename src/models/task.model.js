import mongoose, { Schema } from "mongoose";

const TaskSchema = new Schema(
    {
        title: {
            type: String,
            required: true,
        },
        description: {
            type: String,
            required: false,
        },
        status: {
            type: String,
            required: true,
            Enum: ["pending", "in-progress", "done"],
            default: "in-progress",
        },
        dueDate: {
            type: Date,
            required: false,
        },
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
    },
    {
        timestamps: true,
    },
);

export const Task = mongoose.model("Task", TaskSchema)