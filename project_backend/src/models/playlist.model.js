import mongoose from "mongoose"

const plalistschema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    description: {
        type: String,
        required: true
    },
    videos: [//kai sarre videos hone to humne videos ka  array 
        {
            type: mongoose.Schema.Types.ObjectId,
            ref: "videos"//jo wha double-quotes me hota hai wahi aata hai
        }
    ],
    owner: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "users"//jo wha double-quotes me hota hai wahi aata hai
    }
    ,
    thumbnail: {
        type: String,
        required: true
    },

}, { timestamps: true })
const playlist = mongoose.model("playlist", plalistschema)
export default playlist