class ApiResponse {
  constructor(statusCode = 200, message = "Success", data = []) {
    this.success = true;
    this.statusCode = statusCode;
    this.data = data;
    this.message = message;
  }
}

export default ApiResponse;
