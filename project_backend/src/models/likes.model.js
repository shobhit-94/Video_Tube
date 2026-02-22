import mongoose from "mongoose"

const likeschema = new mongoose.Schema({
    comment: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "comments"
    },

    video: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "videos"
    },
    likedby: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "users"
    },

    tweet: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "tweets"
    },



}, { timestamps: true })
const likes = mongoose.model("likes", likeschema)
export default likes