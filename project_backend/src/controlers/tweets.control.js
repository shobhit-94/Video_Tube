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
import { likevideo } from "../controlers/video.control.js"
import { asyncHandler } from "../utils/asyncHandler.js";
import Tweet from "../models/tweets.model.js"
import { apierror } from "../utils/apierror.js";
import dotenv from "dotenv"
dotenv.config()
import mongoose from "mongoose"
const { ObjectId } = mongoose
const post_tweet = asyncHandler(async (req, res) => {

    try {
        const { content } = req.body
        const owner = req.user._id
        if (!req.user._id) {
            throw new apierror(401, "you have to logged in")
        }

        if (!content) {
            throw new apierror(401, "content is required")
        }
        const post_image_localpath = req.file.path
        if (!post_image_localpath) {
            throw new apierror(401, "post_image_localpath is required")
        }
        const post_image = await uploadoncloudinary(post_image_localpath)
        if (!post_image) {
            throw new apierror(401, "There is a porble in uploading the post to cloudinary")
        }

        const tweets = await Tweet.create({
            owner: req.user._id,
            content,
            image: post_image.url
        })

        if (!tweets) {
            throw new apierror(401, "something went wrong while creating tweet object")
        }

        return res
            .status(200)
            .json(new apiresponse(200, tweets, "your tweet posted successfuly"))




    } catch (error) {
        throw new apierror(401, error?.message, "Something went wrong in tweetcontol")
    }
})
const edit_tweet = asyncHandler(async (req, res) => {
    const { tweetid, new_comment, } = req.body
    if (!req.user.id) {
        throw new apierror(401, "You must have to login first")
    }
    const tweet = await Tweet.findById(tweetid)
    if (!tweet) {
        throw new apierror(403, "NO tweet found")
    }
    const old_imageurl = tweet.image
    const publicid = (old_imageurl).split('/').slice(-1)[0].split('.')[0]
    console.log("publicid of old image is ", publicid)
    await deletefromcloudinary(publicid)

   const new_imagepath=req.file.path
   if(!new_imagepath){
    throw new apierror(401,"new_image path not found")
   } 
   const new_image=await uploadoncloudinary(new_imagepath)
   if(!new_image){
    throw new apierror(401,"Something went wrong  while uploading data on cloudinary")
   }
   const result=await Tweet.findByIdAndUpdate(tweet._id
                                               ,{$set:{image:new_image.url,content:new_comment}}
                                               ,{new:true})

    if(!result){
        throw new apierror(401,"Something went wrong while making changes in th database")
    }
    return res.
           status(200)
           .json(new apiresponse(200,result,"your tweet is updated successfully"))
    
        })
const delete_tweet=asyncHandler(async(req,res)=>{
try {
      const {tweetid}=req.query
      if (!req.user.id) {
        throw new apierror(401, "You must have to login first")
    }
      if(!tweetid){
        throw new apierror(401,"Please provide a tweetid")
      }

      const tweet=await Tweet.findById(new mongoose.Types.ObjectId(tweetid))
      if(!tweet){
        throw new apierror(401,"Please provide a valid tweetid!!No tweet id found in the database")
      }
    if(tweet.owner.toString()!==(req.user._id).toString()){
        throw new apierror(401,"You have not authorized to delete this post")
    }
        const result=await Tweet.findByIdAndDelete(tweet._id,)
        const delete_tweet=await Tweet.deleteOne(tweet._id)
        if(!delete_tweet){
            throw new apierror(401,"Something Went wrong while deleting the tweet from th database")
        }
        return res
               .status(200)
               .json(new apiresponse(200,"post deleted successfully"))
                                                 
    
} catch (error) {
    throw new apierror(401,error?.message||"Somethiing went wrong while deleting the tweet")
}  
})
const get_all_tweets=asyncHandler(async(req,res)=>{
 try {
       if (!req.user._id) {
           throw new apierror(401, "You must have to login first")
       }
//        const {owner_id}=req.query
//    if(!owner_id){
//        throw new apierror(401,"please provide the owner_id")
//    }
   const user=await User.findById(req.user._id)
   if(!user){
       throw new apierror(401,"No user found")
   }
   const result=await Tweet.find({
                   owner:{$in:[user._id]}
   })
   if(result.length===0){
       throw new apierror(401,"No Tweet found")
   }
   console.log(result)
   return res
          .status(200)
          .json(new apiresponse(200,result,"All tweets fetched successfuly"))
   
 } catch (error) {
    throw new apierror(401,error?.message||"Something went wrong while fetching all the tweets ")
 }
 
})
const get_tweet_by_channel_id=asyncHandler(async(req,res)=>{
try {
        if(!req.user._id){
            throw new apierror(401,"Ypu must have to login to get the tweet by owner id")
        }
        const {channelid}=req.query;
        if(!channelid){
            throw new apierror(401,`Channel id not recieved`)
        }
        const channel=await Tweet.findById(new mongoose.Types.ObjectId(channelid))
        if(!channel){
            throw new apierror(401,`Something wnet wrong! Channel not found`)
        }
        console.log(channel)
      return res
             .status(200)
             .json(new apiresponse(200,channel ,"Channel tweet fetched successfully"))
    
} catch (error) {
    throw new apierror(401,error?.message||"Something went wrong in fetching the tweets by channel id")
}
        })
export {
    post_tweet,
    edit_tweet,
    delete_tweet,
    get_all_tweets,
    get_tweet_by_channel_id,
    // Get Tweet by ID,
    // Like a Tweet (Optional)
}