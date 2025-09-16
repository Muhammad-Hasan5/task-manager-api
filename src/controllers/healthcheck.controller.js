import asyncHandler from "../utils/asynchandler";
import ApiResponse from "../utils/api-response";

const healthCheck = asyncHandler(async (req, res) => {
    return res.json(new ApiResponse(
        200, 
        {},
        "Server is healthy and running",
    ))
})

export default healthCheck;