import status from "http-status-codes";
import CustomAPIError from "./custom-api.js";

class BadRequestError extends CustomAPIError {
    constructor(message){
        super(message,status.BAD_REQUEST);
        
    }
}

export default BadRequestError;