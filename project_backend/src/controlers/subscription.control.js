import { uploadoncloudinary, deletefromcloudinary } from "../utils/cloudinary.js";
import apiresponse from "../utils/apiresponse.js"
// import Subscriptions from "../models/subscrption.model.js";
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
const { ObjectId } = mongoose
import Subscriptions from "../models/subscrption.model.js"
import subscriptions from "../models/subscrption.model.js";
import users from "../models/user.model.js";

const createChannelhelper = async (userId, yourchannelname = '', description = "please provide a descrpton") => {
    // Check manually if Subscriptions schema exists.if not then create it
    //But i puted { autoCreate: true } in subscriptions model
    //so don't need to use this but useful if i had not used autocreate true

    //   manually checking if subscription
    const subscriptionSchemaExists = await Subscriptions.exists();
    if (!subscriptionSchemaExists) {
        // If schema does not exist, create it
        await Subscriptions.createCollection();
    }
    // Logic to create a channel for the user
    const check = await Subscriptions.findOne({
        channelownerid: { $in: [new mongoose.Types.ObjectId(userId)] }
    })
    if (check) {
        throw new apierror(401, `You have alredy created a channel!!{one channel for one user} `)
    }

    const temp = await User.findById(new mongoose.Types.ObjectId(userId))
    const user = temp.avatar
    if (!user) {
        user = "No Avatar find while craeting channel"
    }

    const result = await Subscriptions.create(
        {

            channelownerid: userId,
            channelname: yourchannelname,
            description,
            avatar: user,
            // subscriber ye array hai isse mat likha 
            //ye apne aap create ho zaega ..
            // likhoge to error aaegi subscriber is not defined
        }
    )
    if (!result) {
        throw new apierror(401, `Something went wrong while creating the channel for user`)
    }
    return result
}
/*
However, please note that the create_channel function is designed to handle an HTTP request
and response, so calling it directly from another function might not work as expected.
A better approach would be to extract the logic from the create_channel function into a
separate function that can be called from both the create_channel function and the registeruser
 function which is inside user.control.js.
*/
const create_channel = asyncHandler(async (req, res) => {
    try {
        if (!req.user._id) {
            throw new apierror(401, `You Must have to login to create_channel`)
        }
        const { channelname, description } = req.query
        if (!channelname) {
            throw new apierror(401, `channel name not recieved`)
        }
        const result = await createChannelhelper(req.user._id, channelname, description)

        if (!result) {
            throw new apierror(401, `Something went wrong while creating the channel for user`)
        }
        return res
            .status(200)
            .json(new apiresponse(200, result, "Channel created successfully"))
    } catch (error) {
        throw new apierror(401, error?.message || `Failed to create the channel`)
    }

})

const subscribed_done = asyncHandler(async (req, res) => {
    try {

        if (!req.user._id) {
            throw new apierror(401, `You must have to login to subscribe the channel`)
        }
        const { channelid } = req.query
        if (!channelid) {
            throw new apierror(401, `channel id not recived`)
        }
        const check = await Subscriptions.findOne({
            _id: new mongoose.Types.ObjectId(channelid),
            subscriber: { $in: [new mongoose.Types.ObjectId(req.user._id)] }
        })
        if (!check) {
            const subscribed = await Subscriptions.findOneAndUpdate(new mongoose.Types.ObjectId(channelid),
                {
                    $addToSet: { subscriber: req.user._id }
                }
                ,
                { new: true }
            )
            if (!subscribed) {
                throw new apierror(401, `Something went  wrong while subscribing the channel`)
            }
            return res
                .status(200)
                .json(new apiresponse(200, subscribed, "channel subscribed successfully"))
        }

        else {
            const unsubscribed = await Subscriptions.findOneAndUpdate(new mongoose.Types.ObjectId(channelid),
                {
                    $pull: { subscriber: req.user._id }
                }
                ,
                { new: true }
            )
            if (!unsubscribed) {
                throw new apierror(401, `Something went  wrong while unsubscribing the channel`)
            }


            return res
                .status(200)
                .json(new apiresponse(200, unsubscribed, "channel unsubscribed successfully"))

        }
    } catch (error) {
        throw new apierror(401, error?.message || `Failed to perform actions 
        in subscribing or un-subscribing the channel`)
    }

})
/*
const getallchanenls = asyncHandler(async (req, res) => {
    if (!req.user.id) {
        throw new apierror(401, -1, "you have to login to get channels")
    }
    const channels = Subscriptions.find({})//get all channels
    console.log(channels)

    return res
        .status(200)
        .json(new apiresponse(200, channels, "all channel  fetched successfully"))

})*/
const getsubscribercount = asyncHandler(async (req, res) => {
    try {
        if (!req.user._id) {
            throw new apierror(401, `YOu must have to login to count the subscribers`)
        }
        const { channelid } = req.query//channel id is reciving  not channelownerid
        if (!channelid) {
            throw new apierror(401, `channelid not recieved `)
        }
        const count = await Subscriptions.aggregate([
            {
                $match: { _id: new mongoose.Types.ObjectId(channelid) }
            },
            {
                $project: {//new field subscribecount banna jisme keval subscribers ka count hoga  
                    subscribecount: { $size: "$subscriber" }
                }
            }
        ])
        if (count.length === 0) {
            throw new apierror(401, `Something went wrong while counting the subscriber for you`)
        }
        console.log(`Total subscribers is ${count[0].subscribecount}`)
        return res
            .status(200)
            .json(new apiresponse(200, count[0], "Channel subscribers count successfully"))

    } catch (error) {
        throw new apierror(401, error?.message, "Failed to count the subscribers")
    }
})
/*
const updateExistingSubscriptions = asyncHandler(async (req, res) => {
    try {
        // const result = await Subscriptions.updateMany(
        //     { description: { $exists: false } }, // Find documents without description
        //     { $set: { description: "No description provided" } } // Set default value
        // );
        // console.log(`Updated ${result.modifiedCount} subscriptions.`);
        const result = await Subscriptions.updateMany(
                 { channelavatar: { $exists: false } }, // Find documents without description
                 { $set: { avatar: "No avatar" } } // Set default value
             );

        const avatar=await subscriptions.updateMany({
                 
        })
    } catch (error) {
        console.error("Error updating subscriptions:", error);
    }


})*/


const updateExistingSubscriptions = asyncHandler(async (req, res) => {
    try {
        // First, find all subscriptions that need updating
        const subscriptions = await Subscriptions.find({});

        // Process each subscription
        for (const subscription of subscriptions) {
            // Find matching user by channelownerid
            const matchingUser = await User.findOne({
                _id: subscription.channelownerid
            });

            // If matching user found and has an avatar
            if (matchingUser && matchingUser.avatar) {
                // Update the subscription's avatar with the user's avatar
                await Subscriptions.updateOne(
                    { _id: subscription._id },
                    { $set: { avatar: matchingUser.avatar } }
                );
            }
        }

        // Handle subscriptions without any avatar (set default if needed)
        // This will catch any subscriptions that didn't get updated above
        await Subscriptions.updateMany(
            {
                $or: [
                    { avatar: { $exists: false } },
                    { avatar: "No avatar" } // Also update existing "No avatar" entries
                ]
            },
            { $set: { avatar: "No avatar" } }
        );

        res.status(200).json({
            success: true,
            message: "Subscription avatars updated successfully"
        });
    } catch (error) {
        console.error("Error updating subscriptions:", error);
        throw new apierror(500, "Failed to update subscriptions");
    }
});

const getchanneldetails = asyncHandler(async (req, res) => {
    try {

        if (!req.user._id) {
            throw new apierror(401, "you must have to  login to get channel details")
        }
        const { channelowner_id } = req.query
        if (!channelowner_id) {
            throw new apierror("Please provide the channel id")
        }
        const channel_details = await Subscriptions.findOne(
            { channelownerid: new mongoose.Types.ObjectId(channelowner_id) }
            // new mongoose.Types.ObjectId(channelid)
        )
        console.log("hellog")

        if (!channel_details) {
            throw new apierror(401, "fasiled to fetch channel details")
        }

        console.log(channel_details)

        const owner_details = await User.findById(new mongoose.Types.ObjectId(channelowner_id))
        if (!owner_details) {
            throw new apierror("failed to fetch channel owner details")
        }
        console.log("owner_details = ", owner_details)



        const new_res = {}
        new_res.channel_name = channel_details.channelname;
        new_res.avatar_image = owner_details.avatar;

        return res
            .status(200)
            .json(new apiresponse(200, new_res, "all channels details fetched successfully"));
    } catch (error) {
        throw new apierror(401, error?.message, "Failed to get channel details")
    }
})

const gettotalchannels = asyncHandler(async (req, res) => {
    try {
        if (!req.user._id) {
            throw new apierror(401, 'You must have to login to get the videos')
        }
        const channel = await Subscriptions.find(); // No filters applied
        if (!channel || channel.length === 0) {
            throw new apierror(404, "No videos found");
        }

        console.log("videos = ", channel);
        return res
            .status(200)
            .json(new apiresponse(200, channel, "all channels fetched successfully"));
    } catch (error) {
        // Catch unexpected server errors
        return res
            .status(error.statusCode || 500)
            .json(new apiresponse(error.statusCode || 500, null, error.message));
    }
});

export {
    subscribed_done,
    create_channel,
    createChannelhelper,
    getsubscribercount,
    updateExistingSubscriptions,
    gettotalchannels,
    getchanneldetails
}