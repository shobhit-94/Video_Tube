import mongoose from "mongoose"
import { Schema } from "mongoose"
// import User from "./user.model.js"
import mongooseAggregatePaginate from "mongoose-aggregate-paginate-v2"//vidos bahut sari hoi hai 
// import { required } from "yargs"
//hum user ko sarri videos nahi dena chahte hum keval limited videos dena chhte hai us case me use hota hai
//niche mongooseAggregatepaginate ka plugin bhi inject karo
//comments.model.js me bhi use kiya hai

const videoschema = new mongoose.Schema(
  {
    videofile: {
      type: String,//clouadnary url stores here in database
      required: true
    },
    thumbnail: {
      type: String,//cloudinary url stores here in database
      required: true
    }
    ,
    title: {
      type: String,//
      required: true
    }
    ,
    description: {
      type: String,//
      required: true
    },
    duration: {
      type: String,//
      required: true
    },
    views: {
      type: Number,//
      required: true,
      default: 0
    },

    ispublished: {
      type: Boolean,//
      default: true
    },
    owner: {//jo video ko upload kerga uski id
      // type:String,
      // required:true,
      type: mongoose.Schema.Types.ObjectId,
      ref: "users"//jo wha double-quotes me hota hai wahi aata hai
    },
    likedby: [{//jo video ko like kerga uski id
      type: mongoose.Schema.Types.ObjectId,
      ref: "users"
    }],
    likecount: {
      type: Number,
      default: 0
    },
    dislikedby: [{//jo video ko like kerga uski id
      type: mongoose.Schema.Types.ObjectId,
      ref: "users"
    }],
    dislikecount: {
      type: Number,
      default: 0
    },
    channelid: {//jis channel pe ye video uploaded hai
      // type:String,
      // required:true,
      type: mongoose.Schema.Types.ObjectId,
      ref: "subscriptions"//jo wha double-quotes me hota hai wahi aata hai
    },
    channelname: {
      type: String,
      required:true
    }
    ,
    channelavtar: {
      type: String,
      ref: "users"//jo wha double-quotes me hota hai wahi aata hai
    },


  }, { timestamps: true })
// Note->https://www.mongodb.com/docs/manual/core/aggregation-pipeline/
// iske barre me pado

videoschema.plugin(mongooseAggregatePaginate)

const videos = mongoose.model("videos", videoschema)
// Note->video me s lagao or saeree small hi rakho
export default videos