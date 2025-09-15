class ApiResponse {
    constructor(status, data, msg="success", success = true) {
        this.status = status;
        this.data = data;
        this.msg = msg;
        this.success = success;
    }
}

export default ApiResponse;
