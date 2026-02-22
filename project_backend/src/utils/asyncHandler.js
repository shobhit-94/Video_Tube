
const asyncHandler=(fn)=>{
    return  (req,res,next)=>{
    Promise.resolve  ( fn(req,res,next))
    .catch((err) => next(err))
}
}

export{asyncHandler}



//higher order function can accpet other functions as parametrs and excute them
//higher order functions can return a new function
// pehle function jo left me hai usme ek argument aa raha hai
//uske badd right wale me us(fn) se tin argument extract ker liye 

// const asyncHandler=(fn)=>async(req,res,next) =>{
//     try{
//         await fn(req,res,next)
//     }catch(err){
//         res.status(err.code||500)
//         res.json(
//             {
//             success:false,
//             message:err.message
//             })
//     }
// }