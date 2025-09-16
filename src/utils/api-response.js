class ApiResponse {
    constructor(status, data, msg="success") {
        this.status = status;
        this.data = data;
        this.msg = msg;
        this.success = true;
    }
}

export default ApiResponse;
