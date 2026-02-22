import { asyncHandler } from "../utils/asyncHandler.js";
import { apierror } from "../utils/apierror.js";
import { uploadoncloudinary, deletefromcloudinary } from "../utils/cloudinary.js";
import apiresponse from "../utils/apiresponse.js"
import Subscriptions from "../models/subscrption.model.js";
import jwt from "jsonwebtoken"
import json from "body-parser"
import Comment from "../models/comments.model.js"
import Video from "../models/video.model.js"
import User from "../models/user.model.js"
import Like from "../models/likes.model.js"
import verifyJWT from "../middlewares/authmiddleware.js"
import mongoose from "mongoose"
const { ObjectId } = mongoose
import dotenv from "dotenv"
dotenv.config()
import {likevideo} from "../controlers/video.control.js"


const togglevideolike = asyncHandler(async (req, res) => {
    try {
        const{videoid}=req.query
        if (!req.user._id) {
            throw new apierror(401, "Unauthorized acces .You Must login Fisrt!!")
        }
        const video=await Video.findById(new mongoose.Types.ObjectId(videoid))
         if(!video) {
            throw new apierror(401,"Video not found!!")
         }
          const result= await likevideo(req.user._id.toString(),videoid)
          const likecount=await (video.likecount)
      return  res
             .status(200)
             .json(new apiresponse(200,result,"Video toggled successfully"))
    } catch (error) {
        throw new apierror(401,error?.message||"Something went wrong in togglevideolike")
    }
     
})

export {
    togglevideolike
    ,
}