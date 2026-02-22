import mongoose from 'mongoose';
import mongooseAggregatePaginate from 'mongoose-aggregate-paginate-v2';
const commentsschema = new mongoose.Schema({
    content: {
        type: String,
        required: true,
    },
    video: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "videos"//jo wha double-quotes me hota hai wahi aata hai
    },
    owner: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "users"//jo wha double-quotes me hota hai wahi aata hai
    },
    commentreply: [{
        reply: {
            type: String,
            required: true
        },
        repliedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "users"
        },
        likes: {
            type: Number,
            default: 0
        },
        likedby: [{
            type: mongoose.Schema.Types.ObjectId,
            ref: "users"
        }],
        dislikes: {
            type: Number,
            default: 0
        },
        dislikedby: [{
            type: mongoose.Schema.Types.ObjectId,
            ref: "users"
        }],

    }],
    replycount: {
        type: Number,
        default: 0
    }
}, { timestamps: true });
commentsschema.plugin(mongooseAggregatePaginate)
const comments = mongoose.model("comments", commentsschema);
export default comments