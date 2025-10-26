const errorHandler=(err,req,res,next)=>{
    let customError={
        statusCode:err.statusCode || 500,
        msg:err.message || 'Something went wrong try again later'
    }
    if(err.code && err.code===11000){
        customError.statusCode=400
        customError.msg=`Duplicate value entered for ${Object.keys(err.keyValue)} field, please choose another value`
    }
    if(err.name==='CastError'){
        customError.statusCode=400
        customError.msg=`No item found with id: ${err.value}`
    }
    if(err.name==='UnauthenticatedError'){
        customError.statusCode=401
        customError.msg=err.message
    }
    if(err.name==='UnauthorizedError'){
        customError.statusCode=403
        customError.msg=err.message
    }
    if(err.name==='ValidationError'){
        customError.statusCode=400
        customError.msg=Object.values(err.errors).map((item)=>item.message).join(',')
    }
    return res.status(customError.statusCode).json({msg:customError.msg})
}

export default errorHandler;