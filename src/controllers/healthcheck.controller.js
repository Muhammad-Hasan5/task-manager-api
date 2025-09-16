import asyncHandler from "../utils/asyncHandler.js";
import ApiResponse from "../utils/api-response.js";

const healthCheck = asyncHandler(async (req, res) => {
    return res.json(new ApiResponse(
        200, 
        {},
        "Server is healthy and running",
    ))
})

export default healthCheck;