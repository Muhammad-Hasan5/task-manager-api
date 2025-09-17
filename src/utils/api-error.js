class ApiError extends Error {
    constructor(status, msg = "Something went wrong", errors = [], stack = "") {
        super(msg);
        this.status = status;
        this.msg = msg;
        this.success = false;
        this.errors = errors;

        if (stack) {
            this.stack = stack;
        } else {
            Error.stackTraceLimit = 10;
            Error.captureStackTrace(this, this.constructor);
        }
    }
}

export default ApiError;
