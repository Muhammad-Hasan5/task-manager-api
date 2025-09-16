import { validationResult } from "express-validator";
import ApiError from "../utils/api-error.js";

const validate = (req, res, next) => {
    const errors = validationResult(req);
    if (!errors) {
        return next();
    }
    const errorsCollection = [];
    errors.array.map((err) => {
        errorsCollection.push(err);
    });
    throw new ApiError(400, "there are validation errors", errorsCollection);
};

export default validate;
