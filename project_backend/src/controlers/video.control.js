import { asyncHandler } from "../utils/asyncHandler.js";
import { apierror } from "../utils/apierror.js";
import { uploadoncloudinary, deletefromcloudinary } from "../utils/cloudinary.js";
import apiresponse from "../utils/apiresponse.js";
import mongoose, { mongo } from "mongoose";
const { ObjectId } = mongoose;
// import {getuserid} from "../controlers/user.control.js"
import axios from "axios"
import User from "../models/user.model.js"
import Subscriptions from "../models/subscrption.model.js";
import jwt from "jsonwebtoken"


// import utils from cloudinary.utils
import json from "body-parser";
import lookup from "mime";
import dotenv from "dotenv"
dotenv.config()
import Video from "../models/video.model.js"
import verifyJWT from "../middlewares/authmiddleware.js"
import { loggedinusers } from "../controlers/user.control.js"
import progressStore from '../../global.js';
const { getProgress, setCurrentUploadId } = progressStore;
// import uploadoncloudinary from '../utils/cloudinary.js'

/*const liveprogress = asyncHandler(async (req, res) => {
    // Fix 1: Use req.query.uploadid (lowercase) since query params are case-sensitive
    const uploadId = req.query.uploadid;  // Changed from uploadId to uploadid

    console.log("upload id ", uploadId);

    if (!uploadId) {
        return res.status(400).json(new apiresponse(400, null, "uploadid parameter is required"));
    }
    // await uploadoncloudinary(file.path, req.body.uploadId);
    setCurrentUploadId(uploadId);
    const progress = getProgress(uploadId);
    console.log("getProgress upload pe call ", progress);

    return res
        .status(200)
        .json(new apiresponse(200, { progress }, "tracking"));
});*/

let isUploadIdSet = false;

const liveprogress = asyncHandler(async (req, res) => {
    const uploadId = req.query.uploadid;

    console.log("upload id ", uploadId);

    if (!uploadId) {
        return res.status(400).json(new apiresponse(400, null, "uploadid parameter is required"));
    }
     
    if (!isUploadIdSet) {
        setCurrentUploadId(uploadId);
        isUploadIdSet = true;
        const progress = await new Promise(resolve =>
            setTimeout(() => resolve(getProgress(uploadId)), 6000)
        );
        console.log("setCurrentUploadId called for first time with", uploadId);
        return res
        .status(200)
        .json(new apiresponse(200, { progress }, "tracking"));
    } else {
        var progress = getProgress(uploadId);
        console.log("setCurrentUploadId already called, skipping");
    }

    // const progress = getProgress(uploadId);
    // const progress = await new Promise(resolve =>
    //     setTimeout(() => resolve(getProgress(uploadId)), 1000)
    // );

    console.log("getProgress upload pe call ", progress);

    return res
        .status(200)
        .json(new apiresponse(200, { progress }, "tracking"));
});

const uploadvideo = asyncHandler(async (req, res) => {
    try {
        const { title, description, views, status } = req.body

        if (title === "")
            throw new apierror(400, "title is required")
        if (description === "")
            throw new apierror(400, "description is required")
        if (views === "")
            throw new apierror(400, "views is required")
        if (status === "")
            throw new apierror(400, "video status is required")

        console.log("idher kya")
        if (!req.files || !req.files.thumbnail || !req.files.videofile) {
            throw new apierror(400, "Missing uploaded files");
        }
        const thumbnail_localpath = await req.files?.thumbnail[0]?.path;
        const videofile_localpath = await req.files?.videofile[0]?.path;
        //getting into local server
        if (!thumbnail_localpath) {
            throw new apierror(400, "thumbnail field  is required")
        }
        if (!videofile_localpath) {
            throw new apierror(400, "videofile field is required")
        }


        //uploading to cloudinary
        const thumbnail = await uploadoncloudinary(thumbnail_localpath)
        const videofile = await uploadoncloudinary(videofile_localpath)

        if (!thumbnail) {
            throw new apierror(400, "thumbnail not uploaded to cloudinary")
        }
        if (!videofile) {
            throw new apierror(400, "videofile not uploaded to cloudinary")
        }


        function pad(number) {
            return (number < 10) ? '0' : '' + number
        }
        function formatDuration(duration_seconds) {
            const hours = Math.floor(duration_seconds / 3600)
            const minutes = Math.floor((duration_seconds % 3600) / 60)
            const seconds = Math.floor(duration_seconds % 60)
            if (hours > 0) {
                return `${hours}:${pad(minutes)}:${pad(seconds)}`;
            } else {
                return `${pad(minutes)}:${pad(seconds)}`
            }

        }

        console.log("hello1")
        // const response=await axios.get('http://localhost:8002/api/v1/videos/get-user-id')
        console.log("hello2")

        const user = await User.findById(new mongoose.Types.ObjectId(req.user._id))
        if (!user) {
            throw new apierror(401, "User not found in databsase")
        }
        const viewshere = Math.floor(Math.random() * (50 - 10 + 1)) + 10;
        console.log("viewshere = ", viewshere); // outputs a number between 10 and 50

        const channel = await Subscriptions.findOne({
            channelownerid: user._id
        })
        if (!channel) {
            throw new apierror(401, "channel not found in databsase First you have to create channel")
        }
        const video_details = await Video.create(
            {
                owner: req.user.id,//authmiddleware se liya hai
                // owner:mongoose.Types.ObjectId(owner),
                videofile: videofile.url,
                thumbnail: thumbnail.url,
                title,
                description,
                views: viewshere,
                status, //(public,private,premier) ispublished ki jagah
                duration: formatDuration(videofile.duration),
                channelname: channel.channelname,
                channelavtar: user.avatar

                // likecount,
                // likedby

                //createdAt and updatedAt har barr mongoose ad ker dega
                //kyuki video model me timestamps:true hai
            }


        )
        if (!video_details) {
            throw new apierror(400, "video_details not crated")
        }
        console.log("video id is", video_details._id)
        console.log("idher tak aa gaya hai")
        return res
            .status(200)
            .json(new apiresponse(200, video_details, "video Uploaded successfully"))

    } catch (error) {
        console.error("Upload failed:", error);
        return res.status(500).json(
            new apiresponse(500, null, error?.message || "Failed to upload video!! Something went wrong")
        );
    }


})

// const getallvideos = asyncHandler(async (req, res) => {
//     try {
//         const { page = 1, limit = 10, query, sortBy = "createdAt",
//             sortType = desc } = req.query

//         let filter = {}

//         if (!query) {
//             throw new apierror(400, "query is required!")
//         }
//         filter.title = { $regex: query, $options: "i" }

//         // if (!userId) {
//         //     throw new apierror(400, "userId is required!")
//         // }
//         // filter.userId = userId

//         const videos = await Video.find(filter)
//             .sort({ [sortBy]: sortType })//yaha pe [] lagane pade nhi to sortBy ki value read ni hori thi-1=descinding,1=asscending
//             .skip((page - 1) * limit)//skip record in every page
//             .limit(limit)//limit record per page


//         if (!videos) {
//             throw new apierror(400, "failed to fetch videos")
//         }
//         // console.log(videos)
//         const totalvideos = await Video.countDocuments(filter)//us title ki matching ki kitni videos mili
//         if (totalvideos === 0) {
//             throw new apierror(400, "No matches Found")
//         }
//         res.status(200)
//             .json(new apiresponse(200,
//                 {
//                     totalvideos,
//                     totalpages: Math.ceil(totalvideos / limit),
//                     currentpage: page,
//                     videos
//                 }))
//     } catch (error) {
//         throw new apierror(401, error?.message || "Something Went Wrong")
//     }


// })

const getallvideos = asyncHandler(async (req, res) => {
    const { channel_name } = req.query
    if (!req.user._id) {
        throw new apierror(401, 'You must have to login to get the videos')
    }
    if (!channel_name)
        throw new apierror(401, "channel_name is not recieved")
    const channel_details = await Subscriptions.findOne({ channelname: channel_name })
    if (!channel_details) {
        throw new apierror(401, "channel_details not found")
    }
    const videos = await Video.find({
        owner: channel_details.channelownerid
    })
    if (!videos) {
        throw new apierror(401, "videos not found")
    }
    console.log("videos = ", videos)
    return res
        .status(200)
        .json(new apiresponse(200, videos, "Videos fetched successfully"))
})

const gettotalvideos = asyncHandler(async (req, res) => {
    try {
        if (!req.user._id) {
            throw new apierror(401, 'You must have to login to get the videos')
        }
        const videos = await Video.find(); // No filters applied
        // const channel = await Subscriptions.find(); // No filters applied
        if (!videos || videos.length === 0) {
            throw new apierror(404, "No videos found");
        }
        console.log("Total videos.length = ", videos.length)
        // console.log("videos = ", videos);

        return res
            .status(200)
            .json(new apiresponse(200, videos, "all Videos fetched successfully"));
    } catch (error) {
        // Catch unexpected server errors
        return res
            .status(error.statusCode || 500)
            .json(new apiresponse(error.statusCode || 500, null, error.message));
    }
});
const gettotallikevideos = asyncHandler(async (req, res) => {
    try {
        if (!req.user._id) {
            throw new apierror(401, 'You must have to login to get the videos')
        }

        const total_like_videos = await Video.find({
            likedby: { $in: [new mongoose.Types.ObjectId(req.user._id)] }
        })

        console.log("total_like_videos = ", total_like_videos)
        // const videos = await Video.find(); // No filters applied
        // const channel = await Subscriptions.find(); // No filters applied
        if (total_like_videos.length === 0) {
            throw new apierror(404, "No videos found");
        }
        console.log("Total videos.length = ", total_like_videos.length)
        // console.log("videos = ", videos);

        return res
            .status(200)
            .json(new apiresponse(200, total_like_videos, "all liked videos Videos fetched successfully"));
    } catch (error) {
        // Catch unexpected server errors
        return res
            .status(error.statusCode || 500)
            .json(new apiresponse(error.statusCode || 500, null, error.message));
    }
});

const search_by_username = asyncHandler(async (req, res) => {
    try {
        const { username } = req.query
        console.log(username)
        const videos = await Video.aggregate([

            {
                $lookup: {
                    from: 'users',
                    localField: 'owner',
                    foreignField: '_id',
                    as: 'ownerdetails'
                }

            },
            {
                $match: {
                    // username:username.toLowerCase(),
                    'ownerdetails.username': username

                }
            },
            {
                $project: {
                    _id: 1,
                    title: 1,
                    username: 1
                }
            }
        ])


        // console.log("ownerdetails = ",ownerdetails)
        if (!videos?.length) {
            throw new apierror(400, "No matches found !!")
        }

        return res
            .status(200)
            .json(
                new apiresponse(200, videos[0], "channels videos fetched successfully")
            )
    } catch (error) {
        console.log(error?.message || "Something went wrong")
    }
})
const myvideos = asyncHandler(async (req, res) => {
    try {
        if (!req.user._id) {
            // throw new apierror(401, "You umust have to login to get the video_details")
            throw new apierror(401, -1, "You umust have to login to get the video_details")

        }
        // const { video_id } = req.query

        // const result = await Video.findById(new mongoose.Types.ObjectId(video_id))
        const result = await Video.find({
            owner: new mongoose.Types.ObjectId(req.user._id)
        })

        if (!result) {
            // throw new apierror(401, 'Something went wrong while getting video details')
            throw new apierror(401, 0, "You have not uploaded any video yet!")

        }
        // const video = await Video.findById(video_id).lean()
        // if (!video) {
        //     throw new apierror("video not found")
        // }
        // const video_owner = await User.findById(
        //     new mongoose.Types.ObjectId(video.owner)
        // )
        // const avatar = video_owner.avatar
        // if (!avatar) {
        //     throw new apierror(401, "Something went wrong while getting the avatar")
        // }
        // const channel = await Subscriptions.findOne({
        //     // _id: new mongoose.Types.ObjectId(videoid),
        //     _id: video.channelid
        //     ,
        //     // dislikedby: { $in: [user._id] }
        // })
        // if (!channel) {
        //     throw new apierror(401, "Something went wrong while getting subscribers")
        // }
        // console.log("channel = ", channel)
        // // const new_response={
        // //     video,
        // //     avatar
        // // }

        // console.log("logged in user currently = ", req.user._id)
        // const issubscribed = await Subscriptions.findOne({
        //     _id: video.channelid,
        //     subscriber: { $in: [new mongoose.Types.ObjectId(req.user._id)] }

        // })

        // if (!issubscribed) {
        //     // throw new apierror(401, "Something went wrong while getting channel is subcribed or not")
        //     // video.channelid=false
        //     video.issubscribed = false
        //     console.log("hello if me")

        // }
        // else {
        //     console.log("hello else me")
        //     video.issubscribed = issubscribed
        //     // video.channelid = video_owner.channelid
        // }
        // console.log("issubscribed = ", video.issubscribed)

        // // video.issubscribed = issubscribed
        // video.subscribercount = channel.subscriber.length
        // video.avatar = avatar
        return res
            .status(200)
            .json(new apiresponse(200, result, "YOur uploaded videos found successfully"))

    } catch (error) {
        throw new apierror(401, error?.message || "Something went worng in getvdeoid controller")
    }
})
const getvideoid = asyncHandler(async (req, res) => {
    try {
        if (!req.user._id) {
            throw new apierror(401, "You umust have to login to get the video_details")
        }
        const { video_id } = req.query

        const result = await Video.findById(new mongoose.Types.ObjectId(video_id))

        if (!result) {
            throw new apierror(401, 'Something went wrong while getting video details')
        }
        // const video = await Video.findById(video_id).lean()
        // if (!video) {
        //     throw new apierror("video not found")
        // }
        // const video_owner = await User.findById(
        //     new mongoose.Types.ObjectId(video.owner)
        // )
        // const avatar = video_owner.avatar
        // if (!avatar) {
        //     throw new apierror(401, "Something went wrong while getting the avatar")
        // }
        // const channel = await Subscriptions.findOne({
        //     // _id: new mongoose.Types.ObjectId(videoid),
        //     _id: video.channelid
        //     ,
        //     // dislikedby: { $in: [user._id] }
        // })
        // if (!channel) {
        //     throw new apierror(401, "Something went wrong while getting subscribers")
        // }
        // console.log("channel = ", channel)
        // // const new_response={
        // //     video,
        // //     avatar
        // // }

        // console.log("logged in user currently = ", req.user._id)
        // const issubscribed = await Subscriptions.findOne({
        //     _id: video.channelid,
        //     subscriber: { $in: [new mongoose.Types.ObjectId(req.user._id)] }

        // })

        // if (!issubscribed) {
        //     // throw new apierror(401, "Something went wrong while getting channel is subcribed or not")
        //     // video.channelid=false
        //     video.issubscribed = false
        //     console.log("hello if me")

        // }
        // else {
        //     console.log("hello else me")
        //     video.issubscribed = issubscribed
        //     // video.channelid = video_owner.channelid
        // }
        // console.log("issubscribed = ", video.issubscribed)

        // // video.issubscribed = issubscribed
        // video.subscribercount = channel.subscriber.length
        // video.avatar = avatar
        return res
            .status(200)
            .json(new apiresponse(200, result, "video found successfully"))

    } catch (error) {
        throw new apierror(401, error?.message || "Something went worng in getvdeoid controller")
    }
})
const updatvideo = asyncHandler(async (req, res) => {//frontend me ek form-banana post ka
    try {
        try {
            var { videoid, title, description, owner_id } = req.body
            //  const oldvideo=await findOne({title})
            // console.log(owner_id)
            // if(owner_id===oldvideo.owner_id)
            console.log(description)

            console.log(title)
            const oldvideo = await Video.findById(videoid)
            // const oldvideo=await Video.find({owner_id:new mongoose.Types.ObjectId.createFromHexString(ownerid)}).populate('owner') 
            //  console.log(oldvideo)
            var id = oldvideo._id
            console.log("oldvideo.owner.toString()", oldvideo.owner.toString())
            console.log("owner_id", owner_id)


            if ((owner_id) !== oldvideo.owner.toString()) {
                throw new apierror(401, `You are not authorzed to make
                         changes or update in this video`);
            }// console.log(id)


            //     if(!id){
            //     throw new apierror("video not found")
            //    }
            console.log("update")

            const publicid = await (oldvideo.thumbnail).split('/').slice(-1)[0].split('.')[0]
            console.log("public id of old thumbnail is ", publicid)
            await deletefromcloudinary(publicid)

        } catch (error) {
            throw new apierror(401, error?.message || "faild to upload image on cloudinary")
        }
        const newthumbnailpath = await req.file?.path
        if (!newthumbnailpath) {
            console.log("thumbnail path is missing")
        }
        const thumbnail = await uploadoncloudinary(newthumbnailpath)
        if (!thumbnail) {
            console.log("thumbnail is not uploaded to cloudinary")
        }
        console.log("id idher")
        const updated = await Video.findByIdAndUpdate(id, {
            $set: {
                thumbnail: thumbnail.url, title: title,
                description: description
            }
        }, { new: true })

        console.log("id idher")
        res
            .status(200)
            .json(new apiresponse(200, updated, "title,descrption,thumbnail updated succesfully"))

    } catch (error) {
        throw new apierror(401, error?.message || "something went wrong in updating video details")
    }


    // try {
    //     const { title, owner_id, description, username } = req.body
    //     const video = await Video.aggregate([

    //         {
    //             $lookup: {
    //                 from: 'users',
    //                 localField: 'owner',
    //                 foreignField: '_id',
    //                 as: "current_owner"
    //             }
    //         },
    //         {
    //             $match: {
    //                 'current_owner._id': new mongoose.Types.ObjectId(owner_id)
    //                 // new mongoose.Types.ObjectId();
    //                 // 'current_owner.username':username
    //             }
    //         },
    //         {
    //             $project: {
    //                 _id: 1,
    //                 title: 1,
    //                 username: 1
    //             }
    //         }




    //     ])



    //     /*
    //     console.log(video)
    //     [
    //       { _id: new ObjectId('67a23b2f228345fd2e631548'), title: 'chai1234' },
    //       { _id: new ObjectId('67a2418047af6f0e539d4e1a'), title: 'chai12345' }
    //     ]

    //         console.log(video[1].title)//->chai12345


    //     */

    //     return res
    //         .status(200)
    //         .json(new apiresponse(200, video, "video details Updated successfully"))
    // } catch (error) {
    //     throw new apierror(401, error?.message || "something went wrong in updating video details")
    // }
})
const deletevideo = asyncHandler(async (req, res) => {
    //Note direct id ko deleteone me mat dalna {} lagakervo delete nhi 
    // ker paega .. pehle uski id lena recived id se findById() se
    try {
        if (!req.user.id) {
            throw new apierror(401, "You must have to login first")
        }
        const { videoid } = req.query
        if (!videoid) {
            throw new apierror("video id not found")
        }
        const video = await Video.findById(new mongoose.Types.ObjectId(videoid))
        console.log("hello")
        // console.log(id)
        if (!video._id) {
            throw new apierror(401, "Video not found")
        }
        const delete_video = await Video.deleteOne(video._id)
        console.log(delete_video)

        if (!delete_video) {//true or false return kerta hai
            throw new apierror(400, "video found but error while deleting it")
        }
        return res
            .status(200)
            .json(new apiresponse(200, "Video deleted succefully"))
    } catch (error) {
        throw new apierror(401, error?.message || "something went wrong while deleting the video")
    }
})
const deleteAllVideos = asyncHandler(async (req, res) => {
    try {
        if (!req.user?.id) {
            throw new apierror(401, "You must be logged in first");
        }

        const result = await Video.deleteMany({}); // Deletes all documents in Video collection

        if (result.deletedCount === 0) {
            throw new apierror(404, "No videos found to delete");
        }

        return res
            .status(200)
            .json(new apiresponse(200, `${result.deletedCount} videos deleted successfully`));
    } catch (error) {
        throw new apierror(500, error?.message || "Something went wrong while deleting all videos");
    }
});

const likevideo = asyncHandler(async (req, res) => {
    try {
        // const { userid, videoid } = req.query
        const { videoid } = req.query
        /*
                console.log("userid =", userid.toString())
                if (!loggedinusers.has(userid.toString())) {
                    throw new apierror(401, "You Must have to login first to like a video")
                }
        */
        console.log(req.user._id)

        const user = await User.findById(req.user._id)
        const user_already_like = await Video.find({
            _id: new mongoose.Types.ObjectId(videoid),
            likedby: { $in: [user._id] }
        })

        if (user_already_like.length === 0) {//like kerwane ka process
            const video = await Video.findById(new mongoose.Types.ObjectId(videoid))
            console.log(video)
            console.log("like")
            //  const likecount=video.likecount
            const result = await Video.findByIdAndUpdate(video._id,

                {
                    $inc: { likecount: 1 },
                    $addToSet: { likedby: user._id }
                }, { new: true })
            if (!result) {
                throw new apierror(401, "something went wrong while adding the user into likedby field")
            }
            const check_user_prevdislike = await Video.findOne({
                _id: new mongoose.Types.ObjectId(videoid),
                dislikedby: { $in: [user._id] }
            })
            if (check_user_prevdislike) {
                const res = await Video.findByIdAndUpdate(new mongoose.Types.ObjectId(videoid),
                    {
                        $inc: { dislikecount: -1 },
                        $pull: { dislikedby: user._id }
                    }, { new: true }
                )
                if (!res) {
                    throw new apierror(401, "something went wrong while dereasing the dislike when you call the like api")
                }
            }

            const final_result = {}
            final_result.like = true
            // final_result.dislike=false

            // const updated_videodata = await Video.findById(new mongoose.Types.ObjectId(videoid))

            return res
                .status(200)
                .json(new apiresponse(200, final_result, "You have successfuly liked the video"))

        }

        else {

            const video = await Video.findById(new mongoose.Types.ObjectId(videoid))
            const likecount = video.likecount
            console.log(video)
            console.log("user is ", user)
            //  await Video.findByIdAndUpdate(video._id,
            //      {  $inc: { likecount: -1 }, $pull: { likedby: user } }, { new: true })
            //      .then((result) => {
            //         //  console.log("user id removed from the likdbyfield:", result)
            //      })
            //      .catch((error) => {
            //          throw new apierror(error?.message || "Something went wrong while removing the user from the liked field")
            //      })

            //  console.log(video.likedby.includes(user._id))
            // if (video.likedby.includes(user._id)){
            const check_user_present = await Video.findOne({
                _id: video._id,
                likedby: { $in: [user._id] }
            })
            console.log("idher")
            console.log(check_user_present)
            if (check_user_present) {
                const result = await Video.findByIdAndUpdate(video._id,
                    {
                        $inc: { likecount: -1 },
                        $pull: { likedby: user._id }
                    }, { new: true })
                if (!result) {
                    throw new apierror(401, "soething went wrong while adding the user into likedby field")
                }
                const final_result = {}
                final_result.like = false
                // final_result.dislike=true

                // const updated_videodata = await Video.findById(new mongoose.Types.ObjectId(videoid))

                return res
                    .status(200)
                    .json(new apiresponse(200, final_result, "You have successfuly Un-liked the video"))
            }
        }






    } catch (error) {
        throw new apierror(401, error?.message || "something went wrong like/dislike system")
    }
})

const totalvideos_count = asyncHandler(async (req, res) => {
    try {
        if (!req.user_id) {
            throw new apierror(401, `You must have to login to get all vidoes count`)
        }
        const { owner_id } = req.query
        if (!owner_id) {
            throw new apierror(401, `owner is is missing`)
        }
        const totalcount = await Video.find({
            owner: new mongoose.Types.ObjectId(video_owner)
        })
        if (totalcount.length == 0) {
            throw new apierror(401, "No videos posted by the owner")
        }
        return res
            .status(200)
            .json(new apiresponse(200, totalcount, "total count of videos fetched successfully"))


    } catch (error) {
        throw new apierror(401, error?.message || `Something went wrong while fetching Count of videos in backend`)
    }

})

const dislikevideo = asyncHandler(async (req, res) => {
    try {
        if (!req.user._id) {
            throw new apierror(`You must have to login to dislike the video`)
        }
        const { videoid } = req.query
        if (!videoid) {
            throw new apierror(401, `Video id is not provided`)
        }
        const Is_user_already_dislike = await Video.find({
            _id: new mongoose.Types.ObjectId(videoid),
            dislikedby: { $in: [new mongoose.Types.ObjectId(req.user._id)] }
        })

        const video = await Video.findById(new mongoose.Types.ObjectId(videoid))
        if (!video) {
            throw new apierror(401, `Can't find the video`)
        }
        if (Is_user_already_dislike.length === 0)//means user not already disliked the video
        //so dislike the video diskike kerane ka process
        {
            const result = await Video.findByIdAndUpdate(video._id,
                {
                    $inc: { dislikecount: 1 },
                    $addToSet: { dislikedby: new mongoose.Types.ObjectId(req.user._id) }
                },
                { new: true }
            )
            if (!result) {
                throw new apierror(401, `Something went wrong while disliking the video`)
            }
            const dislikecount = video.dislikecount
            console.log(" if me dislikecount = ", dislikecount)
            const final_result = {}
            // final_result.like=false
            final_result.dislike = true

            const check_user_like = await Video.findOne({
                _id: new mongoose.Types.ObjectId(videoid),
                likedby: { $in: [req.user._id] }
            })
            if (check_user_like) {
                const res = await Video.findByIdAndUpdate(new mongoose.Types.ObjectId(videoid),
                    {
                        $inc: { likecount: -1 },
                        $pull: { likedby: req.user._id }
                    }, { new: true }
                )
                if (!res) {
                    throw new apierror(401, "something went wrong while dereasing the like when you call the dislike api")
                }
            }

            // const updated_videodata = await Video.findById(new mongoose.Types.ObjectId(videoid))
            return res
                .status(200)
                .json(new apiresponse(200, final_result, `You have successfully disliked the video`))
        }
        else {
            const result = await Video.findByIdAndUpdate(video,
                {
                    $inc: { dislikecount: -1 },
                    $pull: { dislikedby: new mongoose.Types.ObjectId(req.user._id) }
                }, { new: true })

            if (!result) {
                throw new apierror(401, `Something went wrong while un-disliking the video`)
            }
            const dislikecount = video.dislikecount
            console.log("else me  dislikecount = ", dislikecount)

            const final_result = {}
            // final_result.like=true
            final_result.dislike = false
            // const updated_videodata = await Video.findById(new mongoose.Types.ObjectId(videoid))

            return res
                .status(200)
                .json(new apiresponse(200, final_result, 'You have successfully un-disliked the video'))
        }
    } catch (error) {
        throw new apierror(401, error?.message || `Somethinf went wrong in dislike controller in video.control.js`)
    }

})
const likedislikecount = asyncHandler(async (req, res) => {
    if (!req.user._id) {
        throw new apierror(401, `You must have to login to get likedislike status`)
    }
    const { videoid } = req.query
    if (!videoid) {
        throw new apierror(401, `Video id not provided`)
    }
    // const video=await Video.findById(new mongoose.Types.ObjectId(videoid))//isse bhi ho zata
    // console.log("video = ",video)
    const video = await Video.findOne({
        _id: new mongoose.Types.ObjectId(videoid)
    })
    let you_like = false
    let you_dislike = false
    you_like = await Video.findOne(
        {
            _id: new mongoose.Types.ObjectId(videoid),
            likedby: { $in: [new mongoose.Types.ObjectId(req.user._id)] }
        }
    )
    if (you_like) {
        you_like = true
    }
    else {
        you_like = false
    }

    you_dislike = await Video.findOne(
        {
            _id: new mongoose.Types.ObjectId(videoid),
            dislikedby: { $in: [new mongoose.Types.ObjectId(req.user._id)] }
        }
    )
    if (you_dislike) {
        you_dislike = true
    }
    else {
        you_dislike = false
    }

    if (!video) {
        throw new apierror(401, `Video not found`)
    }

    console.log("video = ", video)
    const likecount = video.likecount
    const dis_likecount = video.dislikecount

    console.log("likecount is  = ", likecount)
    console.log("dislikecount is  = ", dis_likecount)

    const statuofs_like_dislike = {}
    statuofs_like_dislike.likecount = video.likecount
    statuofs_like_dislike.dis_likecount = video.dislikecount
    statuofs_like_dislike.you_like = you_like
    statuofs_like_dislike.you_dislike = you_dislike


    console.log()
    return res
        .status(200)
        .json(new apiresponse(200, statuofs_like_dislike, "Succesfully fetched like/displie status"))
})

const update_dislikecount_and_status = asyncHandler(async (req, res) => {
    try {
        const result = await Video.updateMany(
            {
                dislikedby: { $exists: false },
                dislikecount: { $exists: false },
            },
            {
                $set: { dislikedby: [], dislikecount: 0 }
            }
        )
        console.log(`Updated ${result.modifiedCount} videos with dislikedcount and disilikedby.`);
        return res
            .status(200)
            .json(new apiresponse(200, `Successfully Updated ${result.modifiedCount} videos with dislikedcount and disilikedby.`))
    } catch (error) {
        // console.log(`Error updating in dislikecount and dislikedby fields`)
        throw new apierror(401, error?.message || `Error updating in dislikecount and dislikedby fields`)
    }
})
const updateExistingVideos = asyncHandler(async (req, res) => {
    /* This approach is not good because it need a database call at every itereation 
    so this approach is time-costly for large scale dataset
    use this aggregation approach
    {
    const updateExistingVideos = asyncHandler(async (req, res) => {
  try {
    const result = await Video.aggregate([
      {
        $match: {
          channelid: { $exists: false }
        }
      },
      {
        $lookup: {
          from: 'subscriptions',
          localField: 'owner',
          foreignField: 'channelownerid',
          as: 'channel'
        }
      },
      {
        $unwind: '$channel'
      },
      {
        $set: {
          channelid: '$channel._id'
        }
      },
      {
        $merge: {
          into: 'videos',
          on: '_id'
        }
      }
    ]);

    console.log(`Updated ${result.modifiedCount} Videos.`);
  } catch (error) {
    console.error("Error updating Videos:", error);
  }
});

This code uses the following steps:

1. Match: Find documents in the videos collection where the channelid field does not exist.
2. Lookup: Perform a lookup in the subscriptions collection to find the matching document based on the owner field in videos and the channelownerid field in subscriptions.
3. Unwind: Unwind the resulting array from the lookup to get a single document.
4. Set: Set the channelid field in the videos document to the _id field of the matching subscriptions document.
5. Merge: Merge the updated document back into the videos collection.

Note that this assumes that the owner field in the videos collection matches the channelownerid field in the subscriptions collection.


    }
  */
    try {
        /*  const videos = await Video.find({
              channelid: { $exists: false }
          })
          for (const video of videos) {
              const subscription = await Subscriptions.findOne({
                  channelownerid: video.owner
              })
              if (subscription) {
                  video.channelid = subscription._id;
                  await video.save()
              }
          }*/
        const videos = await Video.find({
            channelavtar: { $exists: false }
        })
        for (const video of videos) {
            const subscription = await Subscriptions.findOne({
                channelownerid: video.owner
            })
            const user = await User.findById(video.owner)
            if (!user) {
                throw new apierror(401, "channel owner details not fetched ")
            }
            if (!subscription) {
                console.log("No matches found for this")
            }
            if (subscription || user) {
                console.log("heloo ")
                video.channelname = subscription.channelname;
                video.channelavtar = user.avatar
                await video.save()
            }
        }

        // console.log((`Updated ${videos.length} Videos.`))
        return res
            .status(200)
            .json(new apiresponse(200, `Updated ${videos.length} Videos successfully`),)
    } catch (error) {

    }
}



)

export {
    liveprogress,
    uploadvideo,
    getallvideos,
    gettotalvideos,
    search_by_username,
    myvideos,
    getvideoid,
    updatvideo,
    deletevideo,
    deleteAllVideos,
    likevideo,
    totalvideos_count,
    likedislikecount,
    dislikevideo,
    update_dislikecount_and_status,
    updateExistingVideos,
    gettotallikevideos
}