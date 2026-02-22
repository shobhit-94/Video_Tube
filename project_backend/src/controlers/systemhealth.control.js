import mongoose from "mongoose"
import { asyncHandler } from "../utils/asyncHandler.js"
import apiresponse from "../utils/apiresponse.js"
import  {apierror} from "../utils/apierror.js"


const healthcheck = asyncHandler(async (req, res) => {
   try {
     const mongoDBConnection = mongoose.connection.readyState === 1
     if (!mongoDBConnection) {
         throw new apierror(401, "mongoDB connection Failed!!")
     } 
 
    //  const serverstaus=await mongoose.connection.db.command({serverstaus:1})
        // issme error aa ri thi command not found
     const serverstaus=await mongoose.connection.db.command({ping:1})

     if(!pingstaus) {
         throw new apierror(401,"Server status checking failed!!")
     }
     res
        .status(200)
        .json(new apiresponse(200,pingstaus,"System  health check successful"))
   } catch (error) {
    throw new apierror(400,error?.message||"Something went wrong while checking health status")
   }
})
export { healthcheck}
