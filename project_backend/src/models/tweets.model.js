import mongoose from "mongoose"

const tweetschema=new mongoose.Schema({
    
    owner:{
   type:mongoose.Schema.Types.ObjectId,
   ref:"User"
    },
    content:{
        type:String,
        required:true
      },
      image:{
        type:String,//cloudinary url stores here in database
    // required:[true]
      }

},{timestamps:true})
const tweet=mongoose.model("tweet",tweetschema)
export default tweet