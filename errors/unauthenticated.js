import status from "http-status-codes";
import CustomAPIError from "./custom-api.js";

class UnauthenticatedError extends CustomAPIError {
    constructor(message){
        super(message,status.UNAUTHORIZED);
    }
}

export default UnauthenticatedError;