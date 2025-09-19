import { body } from "express-validator";

const userSignUpValidator = function () {
    return [
        body("username")
            .notEmpty()
            .withMessage("username is required")
            .isLowercase()
            .withMessage("username should be in lowercase")
            .isLength({ min: 3 })
            .withMessage("username should not contain less than 3 characters"),
        body("email")
            .notEmpty()
            .withMessage("email is required")
            .isEmail()
            .withMessage("email is invalid")
            .isLowercase()
            .withMessage("email should be in lowercase"),
        body("password")
            .notEmpty()
            .withMessage("password is required")
            .isLength({ min: 8 })
            .withMessage("password should not contain less than 8 characters"),
    ];
};

const userLoginValidator = function () {
    return [
        body("username")
            .notEmpty()
            .withMessage("username is required"),
        body("password")
            .notEmpty()
            .withMessage("password is required")
    ];
};

const forgotPasswordValidator = function () {
    return [
        body("email")
            .notEmpty()
            .withMessage("email is required")
            .isEmail()
            .withMessage("email is invalid")
            .isLowercase()
            .withMessage("email should be in lowercase"),
    ];
}

export { userSignUpValidator, userLoginValidator };
