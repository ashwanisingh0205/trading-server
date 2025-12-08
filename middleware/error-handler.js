const errorHandler=(err,req,res,next)=>{
    // Log error to console for debugging
    console.error('Error occurred:', {
        name: err.name,
        message: err.message,
        // statusCode: err.statusCode,
        // code: err.code,
        // stack: err.stack
    });
    
    let customError={
        statusCode:err.statusCode || 500,
        msg:err.message || 'Something went wrong try again later'
    }
    
    // Handle MongoDB duplicate key errors
    if(err.code && err.code===11000){
        customError.statusCode=400
        customError.msg=`Duplicate value entered for ${Object.keys(err.keyValue)} field, please choose another value`
    }
    
    // Handle Mongoose Cast errors
    if(err.name==='CastError'){
        customError.statusCode=400
        customError.msg=`No item found with id: ${err.value}`
    }
    
    // Handle custom UnauthenticatedError
    if(err.name==='UnauthenticatedError'){
        customError.statusCode=401
        customError.msg=err.message
    }
    
    // Handle UnauthorizedError
    if(err.name==='UnauthorizedError'){
        customError.statusCode=403
        customError.msg=err.message
    }
    
    // Handle NotFoundError
    if(err.name==='NotFoundError'){
        customError.statusCode=404
        customError.msg=err.message
    }
    
    // Handle BadRequestError
    if(err.name==='BadRequestError'){
        customError.statusCode=400
        customError.msg=err.message
    }
    
    // Handle Mongoose validation errors
    if(err.name==='ValidationError'){
        customError.statusCode=400
        customError.msg=Object.values(err.errors).map((item)=>item.message).join(',')
    }
    
    // Log the response being sent
    console.log(`Error response: ${customError.statusCode} - ${customError.msg}`);
    
    return res.status(customError.statusCode).json({msg:customError.msg})
}

export default errorHandler;