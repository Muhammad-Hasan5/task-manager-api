import { validationResult } from "express-validator";
import ApiError from "../utils/api-error.js";

const validate = (req, res, next) => {
    const errors = validationResult(req);
    if (errors.isEmpty()) {
        return next();
    }
    const errorsCollection = errors.array()
    return next(new ApiError(400, "there are validation errors", errorsCollection));
};

export default validate;
