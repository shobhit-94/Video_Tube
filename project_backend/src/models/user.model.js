import mongoose from 'mongoose';
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import dotenv from 'dotenv'
dotenv.config()
// console.log(process.env.CLOUDINARY_CLOUD_NAME)
const userschema=new mongoose.Schema({

username:{
    type:String,
    required:true,
    unique:true,
    lowercase:true,
    trim:true,
    index:true//taki searching me aane lage
    // type: mongoose.Schema.Types.ObjectId,
    // ref:"pk"
},
watchhistory:[ {
    // type:String,
    // required:true,
    type: mongoose.Schema.Types.ObjectId,
    ref:"videos"//jo wha double-quotes me hota hai wahi aata hai
}],
email:{
    type:String,
    required:true,
    lowercase:true,
    trim:true,
    unique:true,
},
fullname:{
    type:String,
    trim:true,
    required:true,
    index:true
},
avatar:{
    type:String,//cloudinary url stores here in database
    required:[true]
},
coverimage:{
    type:String,
    required:[true]
},
password:{
    type:String,
    required:[true,"password is required "]
},

refreshtoken:{
    type:String,
    // required:true
},
accesstoken:{
    type:String,
    // required:true
},
category:{
    type:String,
    // required:true
}


},{timestamps:true}
);
//https://mongoosejs.com/docs/middleware.html#pre
//pre hooks dekho 

//Note 1.agar password modified nahi kerna hai to return ker jao
//2. nahi to bcrypt.hash method  me password ko pass kero or 10 round tak vo encrypt kerga phir usse save kerlo current password me
//3. uske BAAD next() call kero aage ke kaam ke liye
userschema.pre('save',async function(next){
    if(!this.isModified('password'))//Agar password modified nahi hua to yahi se wapis jao password mat change kero
        return
    this.password= await bcrypt.hash(this.password,10)
    next()
})

// --------------ab DB password  or user enter password check kero-----------------------
//1.ispasswordcorrect() humne khud define kiya hai .methods ki help se
//or hum ab isse further use ker sakte hai ye userSchema  me add ho gaya .methods ki help se
// 2.bcrypt.compare 2 strings lega password==db password or true or false return keerga

userschema.methods.ispasswordcorrect=async function(password){
    return await bcrypt.compare(password,this.password)
}

//-------ab genrateaccesstoken() ,refreshtoken() wala bhi method create kero or  schema me add kero achi practice hai ye
//access token ko jaldi expire ker dete hai
userschema.methods.genratedaccesstoken=async function(){
    return  jwt.sign(//isse pado documentation se 
        {//1.hum payload likh re hai
            _id:this._id,
            // email:this.email,
            // username:this.username,
            // fullname:this.fullname,
            // accesstoken:this.accesstoken
        }, 
        process.env.ACCESS_TOKEN_SECRET,//2.

        {//3.
            expiresIn:process.env.ACCESS_TOKEN_EXPIRY
        }
    )
}
// Note-> same genratedaccesstoken() jaise bas yaha paylkoad (1st argument) me kam chize hai
//refresh token ko zayada de me expire ker dete hai
userschema.methods.genratedrefreshtoken=async function(){
    return  jwt.sign(//isse pado documentation se 
        {//1.hum payload likh re hai
            _id:this._id, 
            // refreshtoken:this.refreshtoken
        }, 
        process.env.REFRESH_TOKEN_SECRET,//2.

        {//3.
            expiresIn:process.env.REFRESH_TOKEN_EXPIRY
        }
    )
}

const users=mongoose.model("users",userschema);
// Note->video me s lagao or saeree small hi rakho
export  default  users
