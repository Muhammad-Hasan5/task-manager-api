import { body } from "express-validator";

const addTaskValidator = function () {
    return [
        body("title")
            .notEmpty()
            .withMessage("task title is required")
            .isLength({ max: 100 })
            .withMessage("title length should not exceed more than 100 characters"),
        body("description")
            .optional()
            .isLength({ max: 500 })
            .withMessage("title length should not exceed more than 500 characters"),
        body("status")
            .optional()
            .isIn(["done", "in-progress", "pending"])
            .withMessage("invalid status value"),
        body("dueDate").optional().isISO8601().toDate().withMessage("due date must be valid"),
    ];
};

const updateTaskValidator = function() {
    return [
        body("title")
            .notEmpty()
            .withMessage("task title is required")
            .isLength({ max: 100 })
            .withMessage("title length should not exceed more than 100 characters"),
        body("description")
            .optional()
            .isLength({ max: 500 })
            .withMessage("title length should not exceed more than 500 characters"),
        body("status")
            .optional()
            .isIn(["done", "in-progress", "pending"])
            .withMessage("invalid status value"),
        body("dueDate").optional().isISO8601().toDate().withMessage("due date must be valid"),
    ];
}

export { addTaskValidator, updateTaskValidator };
