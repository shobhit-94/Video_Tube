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
import Playlists from "../models/playlist.model.js"
import { apierror } from "../utils/apierror.js";
import dotenv from "dotenv"
dotenv.config()
import mongoose, { mongo } from "mongoose"
import playlist from "../models/playlist.model.js";
const { ObjectId } = mongoose

//create a new  playlist and add song to it 
const createplaylist = asyncHandler(async (req, res) => {
    try {
        console.log("hello")
        if (!req.user._id) {
            throw new apierror(401, "You have to login to create playlist")
        }
       
        const { videoids, name, description } = req.body
        
        if (!videoids) {
            throw new apierror(401, "please provide the videos ")
        }
        if (!name) {
            throw new apierror(401, "please provide name of the playlist")
        }
        if (!description) {
            throw new apierror(401, "please provide the descrption for thr playist ")
        }
        //validate videoids array
        if (!Array.isArray(videoids) || videoids.length === 0) {
            throw new apierror(401, "Invalid video ID's array")
        }
      
        const videoIDS = [];
        for (let i = 0; i < videoids.length; i++) {
            videoIDS.push(new mongoose.Types.ObjectId(videoids[i]));
        }
        console.log("this is")
        // const temp=videoids[videoids.length-1].thumbnail
        const temp=new mongoose.Types.ObjectId(videoids[videoids.length-1])
      
        console.log("temp",temp);
       

        const temp1=await Video.findById(temp)
        console.log("temp1",temp1);
        const playlist = await Playlists.create(
            {
                owner: req.user._id,
                name,
                description,
                videos: videoIDS,
                thumbnail:temp1.thumbnail
            }
        )
        if (!playlist) {
            throw new apierror(401, "Failed to create the playlist")
        }
        console.log(`playlist = ${playlist}`)
        return res
            .status(200)
            .json(new apiresponse(200, playlist, "Plalist created successfully"))


    } catch (error) {
        throw new apierror(401, error?.message || "Internal server error while creating the playlist")
    }
})
//add videos to existing playlist        
const addsongtoplaylist = asyncHandler(async (req, res) => {
    try {
        if (!req.user._id) {
            throw new apierror(401, "You must have to login to add  songs to playlist")
        }

        const { videoids, playlistid } = req.body
        const user = await User.findById(req.user._id)
        if (!user) {
            throw new apierror(401, "your user id is not found in the playlist")
        }
        const target_playlist = await Playlists.findById(new mongoose.Types.ObjectId(playlistid))
        if (!target_playlist) {
            throw new apierror(401, "Playlist not found")
        }
        //   console.log("target_playlist.owner.toString() = ",target_playlist.owner.toString())
        //   console.log("(req.user._id).toString() = ",(req.user._id).toString())

        //check the real user is trying to make changes
        if (target_playlist.owner.toString() !== (req.user._id).toString()) {
            throw new apierror(401, "You have not authorized to add to this playlist")
        }
        /*//another approach by usng aggegation pipelines
        const matching=await Playlists.aggregate([
               {
                   $match:{
                       _id:new mongoose.Types.ObjectId(playlistid),
                       owner:new mongoose.Types.ObjectId(req.user._id)
                   }
               }
           ])
            //another approach
           if(!matching){
                throw new apierror(403,"You are not authorized to edit this playlist")
            }
           */

        const playlist = await Playlists.find({
            _id: new mongoose.Types.ObjectId(playlistid),
            owner: { $in: [user._id] }
        })
        if (playlist.length === 0) {
            throw new apierror(401, `No playlist found 
               so you can't add songs to it`)
        }
        const videoIDS = []
        for (let i = 0; i < videoids.length; i++) {
            videoIDS.push(new mongoose.Types.ObjectId(videoids[i]))
        }

        //   console.log("videoIDS = ",videoIDS)
        const updatedresult = await Playlists.findByIdAndUpdate(target_playlist._id,
            {
                $addToSet: { videos: videoIDS }
            },
            { new: true })

        if (!updatedresult) {
            throw new apierror(401, `Failed to add song in the database`)
        }
        return res
            .status(200)
            .json(new apiresponse(200, updatedresult, `Song added successfully in the playlist`))

    } catch (error) {
        throw new apierror(401, error?.message || "Something went wrong while adding songs to playlist!Try again later")
    }
})
//delete videos from existing playlist    
const deletesongsfromplaylist = asyncHandler(async (req, res) => {
    try {
        if (!req.user._id) {
            throw new apierror(401, "You have to login to delete the videos")
        }
        const { playlistid, videoids } = req.body
        if (!playlistid) {
            throw new apierror(401, "playlist id not recieved")
        }
        const playlist = await Playlists.findById(new mongoose.Types.ObjectId(playlistid))
        if (!playlist) {
            throw new apierror(401, "Playlist not found in the database")
        }

        //check the real user is trying to make changes
        const matching = await Playlists.aggregate([
            {
                $match: {
                    _id: new mongoose.Types.ObjectId(playlistid),
                    owner: new mongoose.Types.ObjectId(req.user._id)
                }
            }
        ])
        //another approach
        /*
         if(playlist.owner.toString()!==(req.user._id).toString()){
        throw new apierror(401,"You have not authorized to add to this playlist")
        }
       */

        if (matching.length === 0) {
            throw new apierror(403, "You are not authorized to edit this playlist")
        }
        const videoIDS = []
        for (let i = 0; i < videoids.length; i++) {
            videoIDS.push(new mongoose.Types.ObjectId(videoids[i]))
        }


        // "Remove all elements from the videos array that are present in the videoIDS array." 
        const updated_playlist = await Playlists.findByIdAndUpdate(playlist._id,
            {
                $pull: { videos: { $in: videoIDS } }
            },
            { new: true })


        if (!updated_playlist) {
            throw new apierror(403, "something went wrong while making changes in the database")
        }
        return res
            .status(200)
            .json(new apiresponse(200, updated_playlist, "playlist updated successfully"))

    } catch (error) {
        throw new apierror(401, error?.message || "Failed to make changes in the playlist")
    }
})

const delete_videofrom_playlist = asyncHandler(async (req, res) => {
    try {
        if (!req.user.id) {
            throw new apierror(401, "Please login first")
        }
        const { video_id, playlistid } = req.query
        const video = await Playlists.findOne({
            _id: playlistid,
            videos: { $in: [new mongoose.Types.ObjectId(video_id)] }
    
    
        })
        if (!video) {
            throw new apierror(401, "Failed to found the video on this playlist")
        }
        const result = await playlist.findByIdAndUpdate(new mongoose.Types.ObjectId(playlistid),
            {
                $pull: { videos: new mongoose.Types.ObjectId(video_id) }
                
            }, { new: true }
        )
        if (result == false) {
            throw new apierror(401, "video is found in playlist but failed to delete it")
        }
    
        return res.
            status(200)
            .json(new apiresponse(200, "video removed from playlist successfully"))
    } catch (error) {
        throw new apierror(401, error?.message || "Something went wrong while Deleting video from the playlist !Try again later")
    }
})
//get all all playlist of a particular user
const getallplaylistofuser = asyncHandler(async (req, res) => {
    try {
        if (!req.user._id) {
            throw new apierror("you must have to login to get this playlist")
        }
        //    const{playlistid}=req.query;
        //    if(!playlistid){
        //     throw new apierror(401,`Playlist id not recieved`)
        //    }
        const matching = await Playlists.aggregate([
            {
                $match: {
                    // _id:new mongoose.Types.ObjectId(playlistid),
                    owner: new mongoose.Types.ObjectId(req.user._id)
                }
            }

        ])
        if (matching.length === 0) {
            throw new apierror(401, "either this user don't have any playlist or required playlist not found")
            // yaha pe respionse bhi de sakte hai
        }

        return res
            .status(200)
            .json(new apiresponse(200, matching, "This is the required playlist"))

    } catch (error) {
        throw new apierror(401, error?.message, `Something went wrong
        while fetching all  playlist of the logged in user`)
    }
})
//get  playlist by playlist id 
const getuserplaylistbyid = asyncHandler(async (req, res) => {
    try {
        if (!req.user._id) {
            throw new apierror(401, "You must have to login to acces this playlist")
        }
        const { playlistid } = req.query
        if (!playlistid) {
            throw new apierror(401, `playlist id not recieved`)
        }
        const mathed_playlist = await Playlists.aggregate([
            {
                $match: {
                    _id: new mongoose.Types.ObjectId(playlistid),
                    owner: new mongoose.Types.ObjectId(req.user._id)
                }
            }
        ])

        if (mathed_playlist.length === 0) {
            throw new apierror(401, "their is no playlist in the databse realted to this playlistid")
        }
        console.log("mathed_playlist.videos = ",mathed_playlist[0].videos.length)
        console.log("mathed_playlist.videos = ",mathed_playlist[0].videos[0])
        const video_array=[]
        for(let i=0;i<mathed_playlist[0].videos.length;i++){
            video_array.push(await Video.findById(mathed_playlist[0].videos[i]))
        }
        const result={}
        result.name=mathed_playlist[0].name;
        result.description=mathed_playlist[0].description;
        result.videos_array=video_array;
        result.owner=mathed_playlist[0].owner;
        result.thumbnail=mathed_playlist[0].thumbnail;
        result.createdAt=mathed_playlist[0].createdAt;
        result.updatedAt=mathed_playlist[0].updatedAt;




        return res
            .status(200)
            .json(new apiresponse(200, result, "playlist fetched successfully"))
    } catch (error) {
        throw new apierror(401, error?.message, `Something went wrong
    while fetching the required playlist with it's id`)
    }
})
//delete playlist may be in the form of array 
const deleteplaylist = asyncHandler(async (req, res) => {
    try {
        if (!req.user._id) {
            throw new apierror(401, "You must have to login to delete your  playlist")
        }
        const { playlistid } = req.body//json ki form me array banaker
        if (!playlistid) {
            throw new apierror(401, `playlist id not recieved`)
        }
        const playlist_array = []
        for (let i = 0; i < playlistid.length; i++) {
            playlist_array.push(new mongoose.Types.ObjectId(playlistid[i]))
        }
        console.log("playlist_array = ", playlist_array)

        const delete_playlist = await Playlists.deleteMany({
            _id: { $in: playlist_array },
            owner: new mongoose.Types.ObjectId(req.user._id)
        }
        )
        if (delete_playlist.deletedCount === 0) {
            throw new apierror(404, `Their is something wrong while
               deleting the current playlist`)
        }
        return res
            .status(200)
            .json(new apiresponse(200, "playlist deleted the successfully"))
    } catch (error) {
        throw new apierror(401, error?.message, `Something went wrong
        while deleting the recived playlist withtheir ids `)
    }
})


export {
    createplaylist,
    addsongtoplaylist,
    deletesongsfromplaylist,
    getallplaylistofuser,
    getuserplaylistbyid,
    deleteplaylist,
    delete_videofrom_playlist
}