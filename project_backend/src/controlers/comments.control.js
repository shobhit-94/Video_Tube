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
import verifyJWT from "../middlewares/authmiddleware.js"
import mongoose from "mongoose"
const { ObjectId } = mongoose
import dotenv from "dotenv"
import likes from "../models/likes.model.js";
dotenv.config()
const getallvideocomments = asyncHandler(async (req, res) => {


    try {



        const { videoid } = req.query

        const comment = await Comment.find({
            video: new mongoose.Types.ObjectId(videoid),
            content: { $ne: "" }
        })
        console.log("comment = ", comment);
        // var Video_on_which_commented = await Video.findById(new mongoose.Types.ObjectId(videoid))
        // console.log("Video_on_which_commented = ", Video_on_which_commented)


        //  Note->yaha agar find(comment.owner).select("-password -refreshtoken")
        // find array return kerta hai na ki object lekin jisne user to ek hi hooga jisse
        // comment.owner===_id match hogi
        //  obj1.username=user_who_commented[0].username,
        // obj1.avatar=user_who_commented[0].avatar
        //asa tu access kerte lekin ye yaha pe sahilogic nhi hai


        //    console.log(comment)
        //    console.log(Video_on_which_commented)
        //    console.log(user_who_commented)


        const temp = []

        /*    const obj1 = {}
            obj1.totalreplycount = comment.length
            obj1.comments = []
            obj1.timestamp = []
            obj1.thumbnail = Video_on_which_commented.thumbnail,
                obj1.title = Video_on_which_commented.title,
                obj1.username = []
            obj1.avatar = []
    */
        for (let i = 0; i < comment.length; i++) {
            const temp1 = {}
            /*  obj1.comments.push(comment[i].content)
              const user_who_commented = await User.findById(new mongoose.Types.ObjectId(comment[i].owner)).select("-password -refreshtoken")
              obj1.username.push(user_who_commented.username)
              obj1.avatar.push(user_who_commented.avatar)*/

            temp1.content = comment[i].content
            temp1.createdAt=comment[i].createdAt
            const user_who_commented = await User.findById(new mongoose.Types.ObjectId(comment[i].owner)).select("-password -refreshtoken")
            temp1.username = user_who_commented.username
            temp1.avatar = user_who_commented.avatar

            temp.push(temp1)
        }

        // console.log("obj1 = ", obj1)
        res
            .status(200)
            .json(new apiresponse(200, temp, "All comments on the required video fetched succcessfully"))

    } catch (error) {
        throw new apierror(401, error?.message || "Something went wrong in fetching comments of this video")
    }


    //    const video=await Comment.aggregate([
    //     {
    //         $lookup:{
    //             from:'users',
    //             localField:"owner",
    //             foreignField:"_id",
    //             as:"commented_user"
    //         }

    //     },
    //      {
    //         $lookup:{
    //               from:"videos",
    //               localField:"video",
    //               foreignField:"_id",
    //               as:"comment_on_video"

    //         }
    //     },

    //     {
    //         $match:{
    //             'commented_on_video._id':new mongoose.Types.ObjectId(videoid),
    //             'commented_user':new mongoose.Types.ObjectId(userid)
    //         }
    //     },



    //    ])
    //    console.log(video[0].comment_on_video)
})

const postcomment = asyncHandler(async (req, res) => {
    try {
        const { content, videoid } = req.query
        const video = await Video.findById(new mongoose.Types.ObjectId(videoid))
        if (!video) {
            throw new apierror(401, "Video not found")
        }
        console.log(video)
        const comment = await Comment.create(
            {
                content,
                owner: req.user.id,
                video: new mongoose.Types.ObjectId(videoid)
            }
        )
        if (!comment) {
            throw new apierror(401, "Comment not posted")
        }
        return res
            .status(200)
            .json(new apiresponse(200, comment, "commemt posted succesfully"))

    } catch (error) {
        throw new apierror(401, error?.message || "Something Went Wong in Posting")
    }
})
const deletecomment = asyncHandler(async (req, res) => {
    try {
        const { commentid } = req.query
        if (!commentid) {
            throw new apierror(401, "Please provide the comment id")
        }
        //  const commentid=await Comment.find({video:new mongoose.Types.ObjectId(videoid)})
        const comment = await Comment.findById(new mongoose.Types.ObjectId(commentid))
        if (!comment) {
            throw new apierror(401, "Comment not found maybe already deleted")
        }
        console.log(comment)
        const del_comment = await Comment.deleteOne(comment._id)
        if (del_comment.deletedCount === 0) {
            throw new apierror(401, "comment found but error while deleting it")
        }
        res
            .status(200)
            .json(new apiresponse(200, "comment deleted successfully"))

    } catch (error) {
        throw new apierror(401, error?.message || "Something went wrong while deleting the comment")
    }
})
const editcomment = asyncHandler(async (req, res) => {
    try {

        const { commentid, comment_message } = req.query
        if (!commentid) {
            throw new apierror(403, "commentid not found")
        }
        const comment = await Comment.findById(new mongoose.Types.ObjectId(commentid))
        if (!comment) {
            throw new apierror(403, "comment not found")
        }
        const update = await Comment.findByIdAndUpdate(comment._id, { $set: { content: comment_message } }, { new: true })
        if (!update) {
            throw new apierror(400, "error while updating the comment  in the dataabse")
        }
        res
            .status(200)
            .json(new apiresponse(200, update, "Comment updated successfully"))
    } catch (error) {
        throw new apierror(400, error?.message || "Something went wrong while updating thr details")
    }
})
//reply of a particulr comment is storing here(importnat)
const comment_reply = asyncHandler(async (req, res) => {
    if (!req.user._id) {
        throw new apierror(`401`, "you must have to login to reply of this comment")
    }
    const { maincomeent_id, replyContent } = req.query
    if (!maincomeent_id) {
        throw new apierror(`main commentid not recieved`)
    }
    const replyid = req.user._id
    /*
    I changed $addToSet to $push because $addToSet is used to add a 
    value to an array only if the value is not already present in the array. 
    In this case, we want to store multiple replies from the same user, so using
     $addToSet would prevent duplicate replies from the same user.
    
    On the other hand, $push is used to add one or more values to an array. In this 
    case, we're using $push to add a new object to the commentreply array, which contains 
    the reply content and the user's ID.
    
    Yes, using $push will allow you to store multiple user IDs and their replies in 
    the commentreply array. The resulting document will look something like this:
    
    */
    const reply = await Comment.findByIdAndUpdate((new mongoose.Types.ObjectId(maincomeent_id))
        , {
            $inc: { replycount: 1 },
            // $addToSet:{comment_reply:replyid}
            $push: {
                commentreply: {
                    reply: replyContent,
                    repliedBy: req.user._id,
                    // likes:0,
                    // dislikes:0,

                }
            },
        }, { new: true })



    if (!reply) {
        throw new apierror(401, `something went wrong while adding your reply in
         the database`)
    }
    return res
        .status(200)
        .json(new apiresponse(200, reply, `Your reply to the ${maincomeent_id}
                     is added` ))


})
const like_in_repliedof_reply_comment = asyncHandler(async (req, res) => {
    // console.log("hello")
    try {

        if (!req.user._id) {
            throw new apierror(401, `You must have to login to like comment`)
        }


        const { maincommentid, idofrepliedcomment_tolike } = req.query

        if (!idofrepliedcomment_tolike || !maincommentid) {
            throw new apierror(401, `either the comment you want to like .it's id not recieved
              or the id of the mainecomment`)
        }
        const comment = await Comment.findById(new mongoose.Types.ObjectId(maincommentid))
        // const reply = await comment.find(new mongoose.Types.ObjectId(idofrepliedcomment_tolike))

        // ye arrow function us main comment me se konsa comment pe like kerna hai
        //vo find ker ra hai
        // const reply = comment.commentreply.find((replied) =>
        //     replied._id.toString() === idofrepliedcomment_tolike);
        let reply;
        for (let i = 0; i < comment.commentreply.length; i++) {
            if (comment.commentreply[i]._id.toString() === idofrepliedcomment_tolike) {
                reply = comment.commentreply[i];
                break;
            }
        }
        if (!reply) {
            throw new apierror(401, `that sub comment not found`)
        }
        // console.log(`comment = ${comment}`)
        console.log(`reply = ${reply}`)
        // maine pehle se like kiya tha or phir se like kera hai
        //to like ko hata do
        if (reply.likedby.includes(req.user._id)) {
            console.log("1a")
            var like = await Comment.findByIdAndUpdate(comment._id,
                {

                    // $inc: { "commentreply.$[reply].likes": 1 }
                    $inc: { "commentreply.$[reply].likes": -1 },
                    $pull: { "commentreply.$[reply].likedby": req.user._id }
                },
                // {
                //     arrayFilters: [{ "reply._id": new mongoose.Types.ObjectId(idofrepliedcomment_tolike) }]
                // }
                {
                    arrayFilters: [{ "reply._id": new mongoose.Types.ObjectId(idofrepliedcomment_tolike) }],
                    new: true
                }

            )
        }
        // maine pehle se dis-like kiya tha or aaab like kera hai
        //to like ker do or disliked me se hata do
        else if (reply.dislikedby.includes(req.user._id)) {
            console.log("2a")
            var like = await Comment.findByIdAndUpdate(comment._id,
                {
                    // $inc: { "commentreply.$[reply].likes": 1 }
                    $inc: {
                        "commentreply.$[reply].dislikes": -1,
                        "commentreply.$[reply].likes": 1
                    },
                    $pull: { "commentreply.$[reply].dislikedby": req.user._id },
                    // $inc: { "commentreply.$[reply].likes": 1 },
                    $addToSet: { "commentreply.$[reply].likedby": req.user._id }
                },
                // {
                //     arrayFilters: [{ "reply._id": new mongoose.Types.ObjectId(idofrepliedcomment_tolike) }]
                // }
                {
                    arrayFilters: [{ "reply._id": new mongoose.Types.ObjectId(idofrepliedcomment_tolike) }],
                    new: true
                }

            )
        }
        //agar like ya dislike khuch ni kiy hai to simple bas like kero
        else {
            console.log("3a")
            var like = await Comment.findByIdAndUpdate(comment._id,
                {
                    // $inc: { "commentreply.$[reply].likes": 1 }
                    $inc: { "commentreply.$[reply].likes": 1 },
                    $addToSet: { "commentreply.$[reply].likedby": req.user._id }
                },
                // {
                //     arrayFilters: [{ "reply._id": new mongoose.Types.ObjectId(idofrepliedcomment_tolike) }]
                // }
                {
                    arrayFilters: [{ "reply._id": new mongoose.Types.ObjectId(idofrepliedcomment_tolike) }],
                    new: true
                }

            )
        }

        if (!like) {
            throw new apierror(401, `something went wrong while in like the comment`)
        }
        return res
            .status(200)
            .json(new apiresponse(200, like, "comment liked successfully"))


    } catch (error) {
        throw new apierror(401, error?.message || "Failed to like the comment")
    }
})
const dis_like_in_repliedof_reply_comment = asyncHandler(async (req, res) => {
    try {

        if (!req.user._id) {
            throw new apierror(401, `You must have to login to like comment`)
        }


        const { maincommentid, idofrepliedcomment_todislike } = req.query

        if (!idofrepliedcomment_todislike || !maincommentid) {
            throw new apierror(401, `either the comment you want to dislike .it's id not recieved
              or the id of the mainecomment`)
        }
        const comment = await Comment.findById(new mongoose.Types.ObjectId(maincommentid))
        // const reply = await comment.find(new mongoose.Types.ObjectId(idofrepliedcomment_tolike))

        // ye arrow function us main comment me se konsa comment pe like kerna hai
        //vo find ker ra hai
        // const reply = comment.commentreply.find((replied) =>
        //     replied._id.toString() === idofrepliedcomment_todislike);

        let reply;
        for (let i = 0; i < comment.commentreply.length; i++) {
            if (comment.commentreply[i]._id.toString() === idofrepliedcomment_todislike) {
                reply = comment.commentreply[i];
                break;
            }
        }
        if (!reply) {
            throw new apierror(401, `that sub comment not found`)
        }
        // console.log(`comment = ${comment}`)
        console.log(`reply = ${reply}`)
        // maine pehle se like kiya tha or ab dislike kera hai
        //to like ko hata do or dislike ko bada do
        if (reply.likedby.includes(req.user._id)) {
            console.log("1b")
            var like = await Comment.findByIdAndUpdate(comment._id,
                {
                    // $inc: { "commentreply.$[reply].likes": 1 }
                    $inc: {
                        "commentreply.$[reply].likes": -1,
                        "commentreply.$[reply].dislikes": 1
                    },
                    $pull: { "commentreply.$[reply].likedby": req.user._id },
                    // $inc: { "commentreply.$[reply].dislikes": 1 },
                    $addToSet: { "commentreply.$[reply].dislikedby": req.user._id }
                },
                // {
                //     arrayFilters: [{ "reply._id": new mongoose.Types.ObjectId(idofrepliedcomment_tolike) }]
                // }
                {
                    arrayFilters: [{ "reply._id": new mongoose.Types.ObjectId(idofrepliedcomment_todislike) }],
                    new: true
                }

            )
        }
        // maine pehle se dis-like kiya tha or aab phir dislike kera hai
        //to dislike ko  hata do
        else if (reply.dislikedby.includes(req.user._id)) {
            console.log("2b")
            var like = await Comment.findByIdAndUpdate(comment._id,
                {
                    // $inc: { "commentreply.$[reply].likes": 1 }
                    $inc: { "commentreply.$[reply].dislikes": -1 },
                    $pull: { "commentreply.$[reply].dislikedby": req.user._id }
                },
                // {
                //     arrayFilters: [{ "reply._id": new mongoose.Types.ObjectId(idofrepliedcomment_tolike) }]
                // }
                {
                    arrayFilters: [{ "reply._id": new mongoose.Types.ObjectId(idofrepliedcomment_todislike) }],
                    new: true
                }

            )
        }
        //agar like ya dislike khuch ni kiy hai to simple bas like kero
        else {
            console.log("3b")
            var like = await Comment.findByIdAndUpdate(comment._id,
                {
                    // $inc: { "commentreply.$[reply].likes": 1 }
                    $inc: { "commentreply.$[reply].dislikes": 1 },
                    $addToSet: { "commentreply.$[reply].dislikedby": req.user._id }
                },
                // {
                //     arrayFilters: [{ "reply._id": new mongoose.Types.ObjectId(idofrepliedcomment_tolike) }]
                // }
                {
                    arrayFilters: [{ "reply._id": new mongoose.Types.ObjectId(idofrepliedcomment_todislike) }],
                    new: true
                }

            )
        }

        if (!like) {
            throw new apierror(401, `something went wrong while in disliking the comment`)
        }
        return res
            .status(200)
            .json(new apiresponse(200, like, "comment disliked successfully"))


    } catch (error) {
        throw new apierror(401, error?.message || "Failed to dislike the comment")
    }
})
//edit  the reply of the comment with respect to maincomment
const edit_comment_reply = asyncHandler(async (req, res) => {
    try {
        const { reply_comment_id, maincomeent_id, content } = req.query
        if (!req.user._id) {
            throw new apierror(401, "You need to login to make changes in your comment")
        }
        const maincomeent = await Comment.findById(new mongoose.Types.ObjectId(maincomeent_id))
        if (!maincomeent) {
            throw new apierror(401, `main comment not found ,may be the user deleted it.`)
        }
        let reply
        for (let i = 0; i < maincomeent.commentreply.length; i++) {
            if (reply_comment_id === (maincomeent.commentreply[i]._id).toString()) {
                reply = maincomeent.commentreply[i]
                break
            }

        }
        const updated_comment = await Comment.findByIdAndUpdate(maincomeent._id,
            {
                // $addtoset keval array field ko set erta hai content ek string type ki field hai 
                // $set abhi type ki field ko set kerta hai
                // $addToSet: { "commentreply.$[reply].reply": content }
                /*
                {
                Here's the solid reason why $addToSet didn't work while $set did:

$addToSet vs $set
- $addToSet is used to add a value to an array only if the value is not already present in the array. It's designed to ensure that the array contains unique values.
- $set is used to set the value of a field to a specified value. It's designed to update the value of a field, regardless of its current value.

Why $addToSet didn't work
In your case, the reply field is a string, not an array. When you tried to use $addToSet on the reply field, MongoDB threw an error because $addToSet is designed to work with arrays, not strings.

Why $set worked
On the other hand, $set worked because it's designed to update the value of a field, regardless of its current value. Since the reply field is a string, $set simply updated its value to the new content.

In summary, the key difference between $addToSet and $set is that $addToSet is designed to work with arrays and ensure uniqueness, while $set is designed to update the value of a field, regardless of its current value or type.
                }
                */
                $set: { "commentreply.$[reply].reply": content }
            }
            , {
                arrayFilters: [{ "reply._id": new mongoose.Types.ObjectId(reply_comment_id) }],
                new: true
            }
        )
        if (!updated_comment) {
            throw new apierror(401, `something went wrong while updating comennt`)
        }
        return res
            .status(200)
            .json(new apiresponse(200, updated_comment, "comment updated successfully"))

    } catch (error) {
        throw new apierror(200, error?.message || "Failed to update comment")
    }
})

const getallrepliedcomment_ofmaincomment = asyncHandler(async (req, res) => {
    if (!req.user._id) {
        throw new apierror(401, `You must have to login to get all the sub-comments
        of main comments`)
    }
    const { maincommentid } = req.query
    if (!maincommentid) {
        throw new apierror(401, `main comment id not recieved`)
    }
    const getallcomment = await Comment.findById(new mongoose.Types.ObjectId(maincommentid))
        .select('-_id -__v -replycount')
    try {
        if (!getallcomment) {
            throw new apierror(401, `something went wrong while fetching the all sub-comments
            of main_comment`)
        }
        // const result = []
        console.log("getallcomment = ", getallcomment)
        return res
            .status(200)
            .json(new apiresponse(200, getallcomment, "All the sub-comments fetched successfully"))

    } catch (error) {
        throw new apierror(401, "Failed to fetch all the subcomments of main comment")
    }
})
const delete_repliedof_reply_comment = asyncHandler(async (req, res) => {
    try {
        if (!req.query) {
            console.log("You must have to login to delet your sub-replied comment")
        }
        const { maincommentid, reply_comment_id } = req.query
        if (!maincommentid || !reply_comment_id) {
            throw new apierror(`401`, "either reply_comment_id or maincommentid not recieved")
        }
        const maincomment = await Comment.findById(new mongoose.Types.ObjectId(maincommentid))
        if (!maincomment) {
            throw new apierror(401, `main comment not found..may be user get deleted it!`)
        }
        let reply
        for (let i = 0; i < maincomment.commentreply.length; i++) {
            if (reply_comment_id === (maincomment.commentreply[i]._id).toString()) {
                reply = maincomment.commentreply[i]
            }
        }
        if (!reply) {
            throw new apierror(401, `that sub-comment not found`)
        }
        //   const deletethis=await Comment.deleteOne(reply._id)
        const deletethis = await Comment.findByIdAndUpdate(maincomment._id,
            {
                $pull: {
                    commentreply: { _id: reply._id }
                },
                $inc: {
                    replycount: -1
                }
            },
            { new: true })
        if (!deletethis) {
            throw new apierror(401, `Something went wrong while deleting this subcomment`)
        }
        return res
            .status(200)
            .json(new apiresponse(200, deletethis, "Your comment successfully deleted"))
    } catch (error) {
        throw new apierror(401, error?.message || "Failed to delete your  the subcomment of maincomment")
    }
})
//add,edit,delete comment 

export {
    getallvideocomments
    , postcomment
    , deletecomment
    , editcomment,
    comment_reply,
    like_in_repliedof_reply_comment,
    dis_like_in_repliedof_reply_comment,
    edit_comment_reply,
    getallrepliedcomment_ofmaincomment,
    delete_repliedof_reply_comment

}