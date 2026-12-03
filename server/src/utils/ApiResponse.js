class ApiResponse {
  constructor(statusCode, message, data = null, pagination = null) {
    this.success = true;
    this.message = message;
    this.data = data;
    this.statusCode = statusCode;

    if (pagination) {
      this.pagination = pagination;
    }
  }
}

export default ApiResponse;