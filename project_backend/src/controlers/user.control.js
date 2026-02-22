import { asyncHandler } from "../utils/asyncHandler.js";
import { apierror } from "../utils/apierror.js";
import { uploadoncloudinary, deletefromcloudinary } from "../utils/cloudinary.js";
import apiresponse from "../utils/apiresponse.js";
import User from "../models/user.model.js"
import Subscriptions from "../models/subscrption.model.js";
import jwt from "jsonwebtoken"

import mongoose from "mongoose";
// import utils from cloudinary.utils
import json from "body-parser";
import lookup from "mime";
import dotenv from "dotenv"
dotenv.config()
import Video from "../models/video.model.js"
import Subscription from "../models/subscrption.model.js";
import LZString from 'lz-string';
//Note->User => ye user.model ka hai
//user=> ye user nam ka object humne khud bayaya hai user ka data lekar

import { createChannelhelper } from "../controlers/subscription.control.js"
import subscriptions from "../models/subscrption.model.js";


//PURPOSE=> ye method userId ke base pe user ko find kerlega or refreshtoken
//ko databse me save kerlagea or refreshtoken and accesstoken ko 
// genrate kerke return kerdega
const genrateaccesstokenAndRefreshToken = async (userId) => {
    try {
        const user = await User.findById(userId);

        const accesstoken = await user.genratedaccesstoken()// ye user.mode.js me hai
        const refreshtoken = await user.genratedrefreshtoken()
        // console.log("access token", accesstoken)
        // console.log("refresh token is ", refreshtoken)
        await User.findByIdAndUpdate(userId, { refreshtoken }, { new: true }
            //     ,(err,user)=>{
            //     if(err){
            //         console.log("error isme:",err)
            //     }else{
            //         console.log("Refresh token is stored",user)
            //     }

            // }
        )
        //      user.refreshToken = refreshtoken;//refreshtoke ko databse me save karo 
        //joki kaam aaega user ko validate kerne me 
        //jab user ko new access token dena hoga(readme.md pado LEC-14)
        //    await user.save({ validateBeforeSave: false })//database mongoDB se aaya hai to 
        //save method hai isem
        //validateBeforeSave:false agar nahi
        // kerte to refreshtoken
        //bina sari fields liye update hi nhi hota

        return { accesstoken, refreshtoken }



    } catch (error) {

        throw new apierror(401, error?.message || "Failed to genrateaccessandrefeshtoken")
    }
}

const registeruserandcreatechannel = asyncHandler(async (req, res) => {

    //     res.status(200).json(
    //     {
    //         message:"chai aur code"
    //     }
    // )
    //  --------------------
    //1.Get user details from frontend
    //2.Validation-not empty to nahi hai koi field
    //3.check if user is already exist with the help of ,username,emaile.e.t.c
    //4.check for required imagesand check for avtars ..if yes follow .1)multer upload it to localstoarge
    //                                                               2.)upload  it to cloudnary  then
    //                                                               3.)ensure that avatars is uplosded to both th platform    
    //5.create object of userdata to upload on mongoDB((data is uploaded in the form of objects beacuse it is NOSQL database))
    //6.remove password and refresh token fields from response beacuse mongodb gives all the data asitis so we dont want password and refresh token visible in response
    //7.check user is created if YES then return RESPONSE otherwise give ERROR


    //1.Getting user details from user
    try {
        const { fullname, email, username, password, category } = req.body

        console.log(`email is ${email} \n password is ${password}
        \n username is ${username} \n fullname is ${fullname}`)
        // const newuser=new user({fullname,email,username,password,avatar,
        //     coverimage});
        // })


        //2.validastion
        if (fullname === "")
            throw new apierror(400, "full name is required ")
        if (email === "")
            throw new apierror(400, "email is required")
        if (username === "")
            throw new apierror(400, "username is required")
        if (password === "")
            throw new apierror(400, "password is required")
        if (category === "")
            throw new apierror(400, "category is required")

        console.log("hello ji");
        //3.check user is already existed or not
        const existeduser = await User.findOne({
            $or: [{ username: username.trim() }, { username }, { email }]
            // email
        })

        if (existeduser) {
            throw new apierror(409, "user with email or username is already existed")
        }

        //4.Getting files and uploading on cloudnary
        // NOTE-req..body me  express hume sara respnse de deta hai lekin
        //humne bich me multer add kiya hai jiske karan ek extra property (field)
        // add hui hai jo hume server pe multer ke dwara rakhe avatar,coverimage ka local path 
        // dega

        //console.log()karke dekho req.files ko or samzho kyakya milega
        // const avatarlocalpath=await req.files.path;

        const avatarlocalpath = await req.files?.avatar[0]?.path;//avatar ki 1stproperty le li
        const coverimagelocalpath = await req.files?.coverimage[0]?.path;
        // const coverimagelocalpath= await  req.files[coverimage][0].path;

        // console.log(`path is ${avatarlocalpath}`);
        //  console.log(req.body)
        //  console.log(req.files)

        if (!coverimagelocalpath) {
            throw new apierror(400, "coverimage file is required")
        }
        if (!avatarlocalpath) {
            throw new apierror(400, "Avatar file is required")
        }
        //  console.log(avatarlocalpath)
        //  console.log(coverimagelocalpath)

        //uploading on cloudnary which takes time so put await and 
        const avatar = await uploadoncloudinary(avatarlocalpath)
        const cover = await uploadoncloudinary(coverimagelocalpath)
        //   console.log(avatar)

        if (!avatar) {//check if avatar is available
            throw new apierror(400, "avatar is required")
        }
        if (!cover) {
            throw new apierror(400, "coverimage is required")
        }

        //5.Create a object of userdata to uploaad on cloudnary
        console.log("yaha pe!!")
        const user = await User.create(
            {
                fullname,
                avatar: avatar.url,
                coverimage: cover ? cover.url : "",
                email,
                password,
                username: username.toLowerCase(),
                category

            }

        )
        // Call the createChannel function
        /*      const result = await createChannelhelper(user._id)
              if (!result)
                  throw new apierror(401,"Failed to create channel for user")
      
              console.log("channel = ",result)
      
      */
        // async function createUser(){
        //     try{
        //         var user=await User.create(
        //             {
        //               fullname,
        //               avatar:avatar.url,
        //               coverimage:cover?cover.url:"",
        //               email,
        //               password,
        //               username:username.toLowerCase()
        //             })
        //         }catch(err){
        //         console.log("Error is that",err)
        //     }
        // }
        // createUser()
        // const saveduser=await user.save();
        // if(!saveduser){
        //     throw apierror(400,"user is not created")
        // }


        //6.Remove passwords and refreshtoken fields from resonse


        //Note(46:25) agar mongodb  me usersuccfully create ho gaya to 
        //mongodb us user ko id dega jo hum (._id ) se pata laga sakte hai
        //or phir uspe select method laga ke "" me space space dal kerke 
        //un  fields ko hide ker sakte hai jo hum user ko nahi dikhana chahte  
        console.log(`user id is ${user._id}`)
        const createduser = await User.findById(user._id).select(
            "-password -refreshtoken"
        )

        if (!createduser) {
            throw apierror(500, "something went wrong while registering the user")
        }


        //7. returing the resonse to resonse.js me jisme
        //apiresponse class hai jsike keran humne yaha ek object banaya
        //or usee bheza 
        //class apiresponse{
        // constructor(statuscode,data,message="success")
        //asa khuc hai whaa pe
        return res
            .status(201)
            .json(new apiresponse(200, createduser, "User registered succfully"))
    } catch (error) {
        throw new apierror(401, error?.message || "Failed to register user")
    }
})
const loggedinusers = new Set()
const loginuser = asyncHandler(async (req, res) => {
    //   Steps for login user
    // 1.take data from req body
    //2.username or email(dono me se kisi pe bhi login de sakte ho user ko)
    //3.find the user in a database 
    //4.check password if no then  display your password is incorrect
    //5.if yes then genrate access and refresh token(iske liye humne sabse uper 
    //  alaag method hi bana liya hai)
    //6.send cookes to user




    //1.Taing data from user
    try {

        const { username, email, password } = req.body
        console.log(username, email, password)
        // if (!username || !email) {
        // if (!username && !email) {//agar dono required hai to to ye chalega error de dega
        //     if(!(username || email)){//agar ek required hai to ye nhi chalega
        //     throw new apierror(400, "username or password is required")
        // }
        if (req.body.username === undefined && req.body.email === undefined)
            throw new apierror(400, "username or password is required")

        //user is present or not 
        //isse user present liko to zayada accha rahrega
        //.2 .3 find user in a wth either email or username
        const user = await User.findOne({
            $and: [{ username }, { email }]
        })
        //   console.log("USer is = ",user)
        if (!user) {
            throw new apierror(400, "user does not exist")
        }
        // console.log("hello")
        //4.password checking   
        const ispasswordvalid = await user.ispasswordcorrect(password)
        console.log("hello")
        if (!ispasswordvalid) {
            throw new apierror(400, "password is incorrect")
        }
        try {
            loggedinusers.add(user._id.toString())
            console.log("loggedinusers = ", loggedinusers)
        } catch (error) {
            throw new apierror(401, error?.message || "error while adding the userid in login set()")
        } console.log("bhai")


        //5.Create access and refresh Token
        const { accesstoken, refreshtoken } = await genrateaccesstokenAndRefreshToken(user._id)
        //destruture ker liya jase req.body ko kera tha uper

        const loggedinuser = await User.findById(user._id).
            select("-password ")
        console.log("loggedinuser username is = ", loggedinuser)

        // 6.send cookies to user
        const options = {//By default cokkie ko koi bhi modify ker sakta hai
            //lekin jab httpOnly,secure ko laga diya to vo keval sever se hi
            //access ho sakte hai
            // httpOnly: true
            // secure: true,
        }

        // req.session.userid=user._id
        // console.log("access token", accesstoken)
        // console.log("refresh token is ", refreshtoken)
        console.log("##")

        // const compressedToken = LZString.compressToUTF16(JSON.stringify({
        //     accesstoken,
        //     refreshtoken,
        //   }));
        /*  const tokenParts = [];
          const token = JSON.stringify({ accesstoken, refreshtoken });
          const chunkSize = 2000; // Adjust this value based on your needs
          for (let i = 0; i < token.length; i += chunkSize) {
            const chunk = token.slice(i, i + chunkSize);
            tokenParts.push(chunk);
          }
       console.log("tokenParts = ",tokenParts[0])
         
          // Add more cookies as needed
          return res
            .status(200)
            .cookie('tokenPart1', tokenParts[0], options)
            .cookie('tokenPart2', tokenParts[1], options)
            .cookie('tokenPart3', tokenParts[2], options)
            .cookie('tokenPart4', tokenParts[3], options)
            .json(new apiresponse(200, { user: loggedinuser,accesstoken,refreshtoken }, "User logged in Successfully"));
        */
        //   console.log
        /*  return res
          .status(200)
          .cookie('compressedToken', compressedToken, options)
          .json(new apiresponse(200, {
            user: loggedinuser,
          }, "User logged in Successfully"));
        
         */
        return res
          .status(200)
          .cookie("accesstoken", accesstoken, {
            // domain: '127.0.0.1',
            path: "/",
            httpOnly: false, //  Prevents JavaScript from accessing it
            secure: true, //  Required for HTTPS
            sameSite: "Lax", // ❌ "None" requires `secure:true` in Chrome
          })
          .cookie("refreshtoken", refreshtoken, {
            // domain: '127.0.0.1',
            path: "/",
            httpOnly: false,
            secure: true,
            sameSite: "Lax", // ❌ "None" requires `secure:true` in Chrome
          })
          .json(
            new apiresponse(
              200,
              {
                user: loggedinuser,
                accesstoken,
                refreshtoken,
              },
              "User logged in Successfully"
            )
          );

        /*
                return res
                    .status(200)
                    // .cookie('loggedinusers', Array.from(loggedinusers).join(','), options)
                      .cookie('cookie-name', 'cookie-value', {
                        SameSite: 'None',
                        // Secure: true
                      })
                    .cookie(`accesstoken`, accesstoken)
                    .cookie(`refreshtoken`, refreshtoken)
                    .json(
                        new apiresponse(200,//ye status code hai 
        
                            {//ye data ka field hai (apiresponse.js me dekho)
                                user: loggedinuser
                                , accesstoken, refreshtoken
                            },
        
                            "User logged in Successfully"//ye message field hai
                        )
                    )
                    */
        // return res
        // .status(200)
        // .setHeader("Set-Cookie", `loggedinusers=${Array.from(loggedinusers).join(',')};;`)
        // .setHeader("Set-Cookie", `accesstoken_${user._id}=${accesstoken}; `)
        // .setHeader("Set-Cookie", `refreshtoken_${user._id}=${refreshtoken}; `)
        // .json(new apiresponse(200, { user: loggedinuser, accesstoken, refreshtoken }, "User logged in Successfully"))



    } catch (error) {
        throw new apierror(401, error?.message || "Failed to logged in")

    }


})

const logoutuser = asyncHandler(async (req, res) => {
    try {

        // **Process
        //logout kernre ke liye hume pehle us user ko find kerna hoga
        // fir databse me rakhe hue refreshtoken pe undefined dal do 
        // fir cookies ko delte kerdo
        //3 arguments lega ye
        await User.findByIdAndUpdate(//iska rfrence store kerne ki zarurat nahi hai

            req.user._id,//1.maine user ki id le li body se

            {
                $set: {//2.ab us id  ka refresh token ko delete ker diya 
                    //set ek mongoDB opeator hai jo value ko set kerte hai         
                    refreshToken: undefined
                }

            },
            {
                new: true//3.bydefault findByIdAndUpdate() return old values
                //so when we write new:true it returns  updated value
            }

        )
        try {
            var useridtoreturn = req.user._id.toString()
            loggedinusers.delete(req.user.id.toString())


        } catch (error) {
            throw new apierror(401, error?.message || "Error while delting the user from logout set")
        }     //.delete cookies of  user which is in the database
        //Thoda code thoda sa loinuser se hi copy kera hai 
        const options = {//By default cokkie ko koi bhi modify ker sakta hai
            //lekin jab httpOnly,secure ko laga diya to vo keval sever se hi
            //access ho sakte hai
            // httpOnly: true,
            // secure: true,

        }
        return res
            .status(200)
            // .clearCookie(`accesstoken_${useridtoreturn}`, options)
            // .clearCookie(`refreshtoken_${useridtoreturn}`, options)
            // .clearCookie('loggedinusers', useridtoreturn, options)
            .clearCookie(`accesstoken`, options)
            .clearCookie(`refreshtoken`, options)

            .json(
                new apiresponse(200,//ye status code hai 

                    { useridtoreturn },

                    "User logged out Successfully"//ye message field hai
                )
            )

    } catch (error) {
        throw new apierror(401, error?.message || "Failed to logged out")

    }
})

const refreshaccesstoken = asyncHandler(async (req, res) => {
    try {
        console.log("refresh")
        // Check if req.user is defined
        console.log("req.user = ", req.user)
        if (!req.user) {
            throw new apierror(401, "Unauthorized access");
        }

        const incomingrefreshtoken = req.cookies.refreshtoken || req.body.refreshtoken
        console.log("cookie ka refresh token", incomingrefreshtoken)
        // if (!incomingrefreshtoken) {
        //     throw new apierror(401, "unauthorized access")
        // }

        //2.verifcation process of refreshtoken of user with refreshtoken stored in a database
        //authmiddlewares.js me bhi humne accesstoken ko cookies se hi manwaya tha
        //phir same wase same kera haijwt.verify()  jaise yaha kiya hai
        //jwt.verify() padho ki vo kya kerta hai

        console.log("hello")
        const decodedtoken = jwt.verify(incomingrefreshtoken, process.env.REFRESH_TOKEN_SECRET)


        const user = await User.findById(decodedtoken?._id)

        if (!user) {
            throw new apierror(401, "invalid refreshtoken of user")
        }
        console.log("user ka refresh token = ", await user?.refreshtoken)
        //customer ke pass !==  database me 
        //refreshtoken          customer ka refreshtoken
        if (incomingrefreshtoken !== await user?.refreshtoken) {//Agar match nahi hue
            throw new apierror(401, "Refresh token is expired or used")
        }

        const { accesstoken, refreshtoken } = await genrateaccesstokenAndRefreshToken(user._id)
        const options = {
            // httpOnly: true,
            // secure:true isse mat likhna
        }
        console.log(`new refresh token is ${refreshtoken}`)
        return res
            .status(200)
            .cookie(`accesstoken`, accesstoken, options)
            .cookie(`refreshtoken`, refreshtoken, options)
            .json(
                new apiresponse(200,
                    { accesstoken, refreshtoken },
                    "access token refreshed successfully"
                )
            )

    } catch (error) {
        throw new apierror(400, error?.message || "Invalid refresh token ")
    }
})
const changecurrentpassword = asyncHandler(async (req, res) => {
    //isse veify bhi kerlene verifyJWT middleware method se


    try {



        //Note=>agar hume ek field confirm password bhi milta to hum asa kerte 
        //    const {oldpassword, newpassword,confirmpassword} =req.body
        //    if(!(newpassword==confirmpassword)){
        //     throw new apierror(400,"confirm and new passowrd are not same")
        //    }


        const { oldpassword, newpassword } = req.body
        //Agar user password change kerna chah ra hai  to matlab vo logged in hai
        //agar logged in hai to uski id database e nikal lo
        //humne authmiddleware.js me niche req.user=user kera tha means body
        console.log(oldpassword, newpassword)
        if (!oldpassword && !newpassword) {
            throw new apierror(400, "old password and newpassword not found")
        }

        const user = await User.findById(req.user?._id)//
        const ispasswordcorrect = await user.ispasswordcorrect(oldpassword)//password check kero
        //predefind
        if (!ispasswordcorrect) {
            throw new apierror(400, "Invalid password!!please Enter correct password")
        }


        user.password = newpassword//ab new password ko set kero or phir usko save bhi kero
        await user.save({ validateBeforeSave: false })//user.model.js me save() methods se
        //validate before save ko false kero nhi to vo 
        //models ke sare fields ke bina save nhi kerega
        //hume to sirf password ko moidy kerna hai

        return res
            .status(200)
            .json(new apiresponse(200, {}, "passowrd changed successfully"))

    } catch (error) {
        throw new apierror(400, error?.message || "Failed to chaned password")
    }
})

const getcurrentuser = asyncHandler(async (req, res) => {
    if (!req.user._id) {
        throw new apierror(401, `You must have to login in order to get current user
            details`)
    }
    const user = await User.findById(new mongoose.Types.ObjectId(req.user._id)).
        select("-password -refreshtoken")
    const result = {}
    result = user
    // result.channeldescrption=
    return res
        .status(200)
        .json(new apiresponse(200, user, "current user fetched successfully"))
})

//ab hum fullname or email ko update kerna chahte hai
const updateaccountdetails = asyncHandler(async (req, res) => {
    try {
        const { fullname, email } = req.body
        if (!fullname && !email) {
            throw new apierror(400, "All fields are required")
        }


        //User.findByIdAndUpdate(req?._id,{},{})
        //  $set:{} mongoose operator bhi ek object leta hai 
        const new_user = await User.findByIdAndUpdate(new mongoose.Types.ObjectId(req.user._id),
            { $set: { fullname: fullname, email: email } }
            , { new: true }) //28.10 pe 
        if (!new_user) {
            throw new apierror(401, "Something went wrong while updating the email and username in backend")
        }
        const user = await User.findById(req.user?._id).select("-password")
        //new:true likhne se jo updated values hai usko  return kerega
        //.select laganeke ke liye maine

        console.log("New user username and email is ", user.username, user.email)
        res
            .status(200)
            .json(new apiresponse(200, {}, "Details updated successfully"))


    } catch (error) {
        console.log("error in updating accout details error :", error);
    }
})

const updateuseravatar = asyncHandler(async (req, res) => {

    try {
        // const { username } = req.body
        // const olduser = await User.findOne({ username })
        // const id = await User.findById(olduser)
        try {
            const user = await User.findById(new mongoose.Types.ObjectId(req.user._id))
            const publicid = (user.avatar).split('/').slice(-1)[0].split('.')[0]
            console.log("publicid of old avtar image is ", publicid)

            await deletefromcloudinary(publicid)


        } catch (error) {
            console.log("updateavatar error:", error)
        }
        // const avatarlocalpath = await req.files?.avatar[0]?.path;//1.pehle new avatar ka path lo
        const avatarlocalpath = req.file?.path
        if (!avatarlocalpath) {
            throw new apierror(400, "Avatar file is missing")
        }

        const avatar = await uploadoncloudinary(avatarlocalpath)//2.avatar ka localpath se avatar
        //ko cloudinary pe upload kero
        //phir cloudinary us complete avatar object
        //ko return ker dega phir usssme se url nikal lo
        if (!avatar) {
            throw new apierror(400, "avatar url is missing")
        }

        //3.ab database me User model me avatar string(url) type ki hai 
        // to us url  ko cludinary object walae avatar ke url se upload kerne
        const userupdatedavatar = await User.findByIdAndUpdate(new mongoose.Types.ObjectId(req.user._id),
            { $set: { avatar: avatar.url } },
            { new: true }).select("-password")

        console.log("LLidher")
        return res.status(200).json(new apiresponse(200, userupdatedavatar, "avatar updated successfully"))

    } catch (error) {
        throw new apierror(400, error?.message || "update avatar and delete old avatar failed")
        // console.log("update avatar and delete old avatar failed",error)
    }
})

const updateusercoverimage = asyncHandler(async (req, res) => {
    // const coverimagelocalpath = await req.files?.coverimage[0]?.path;//1.pehle new avatar ka path lo
    // if (!coverimagelocalpath) {
    //     throw new apierror(400, "cover file is missing")
    // }

    // const cover = await uploadoncloudinary(coverimagelocalpath)//2.avatar ka localpath se avatar
    // //ko cloudinary pe upload kero
    // //phir cloudinary us complete avatar object
    // //ko return ker dega phir usssme se url nikal lo
    // if (!cover.url) {
    //     throw new apierror(400, "cover url is missing")
    // }

    // //3.ab database me User model me avatar string(url) type ki hai 
    // // to us url  ko cludinary object walae avatar ke url se upload kerne
    // const userupdatedcoverimage = await User.findByIdAndUpdate(req?._id, { $set: { cover: cover.url } }, { new: true }).select("-password")
    // return res.status(200).json(new apiresponse(200, { userupdatedcoverimage }, "coverimage updated successfully"))
    try {
        // const { username } = req.body
        // const olduser = await User.findOne({ username })
        // const id = await User.findById(olduser)
        if (!req.user._id) {
            throw new apierror(401, `You must have to login to update the coverimage`)
        }

        try {
            const user = await User.findById(new mongoose.Types.ObjectId(req.user._id))
            if (!user) {
                throw new apierror(401, `${req.user._id} is not found in
                    the database`)
            }

            const publicid = (user.coverimage).split('/').slice(-1)[0].split('.')[0]
            console.log("public id of old coverimage is", publicid)
            await deletefromcloudinary(publicid)

        }
        catch (error) {
            console.log("coverimage failed to update", error.message)
        }
        const newcoverimagelocalpath = req.file?.path
        if (!newcoverimagelocalpath) {
            throw new apierror(400, "coverimage path is missing")
        }
        const coverimage = await uploadoncloudinary(newcoverimagelocalpath)
        if (!coverimage) {
            throw new apierror(400, "coverimage is not uploaded on cloudinary")
        }

        const userupdatedcoverimage = await User.findByIdAndUpdate(new mongoose.Types.ObjectId(req.user._id)
            , {
                $set: { coverimage: coverimage.url }
            },
            { new: true }).select("-password")
        return res.status(200).json(new apiresponse(200, userupdatedcoverimage, "coverimage updated successfully"))


    } catch (error) {
        throw new apierror(400, error?.message || "something went wrong")
    }
})

// const getuserchannelprofile = asyncHandler(async (req, res) => {
//     // pipelines
//     try {
//         if (!req.user) {
//             throw new apierror(401, "You must have to login to find the channel")
//         }
//         // const {user_name} = req.params
//         const { user_name } = req.query
//         if (!user_name) {
//             throw new apierror(400, "username is missing")
//         }
//         const user = await User.findOne(
//             {
//                 username: user_name
//             }
//         );
//         if (!user) {
//             throw new apierror(401, "No user found")
//         }
//         // const username = await User.find(user_name)
//         console.log(user)

//    const channel = await User.aggregate([
//             {
//                 $match: {
//                     username: user.username.toLowerCase()
//                 }
//             },

//             {
//                 //1.mere kitne subscibers hai
//                 $lookup: {
//                     from: "subscriptions",
//                     localField: "_id",
//                     foreignField: "channel",//sarre documents me channels list me mere channel kaa naam dekh lo
//                     as: "subscribers"       //lo or un sabko count ker lo
//                 }

//             },

//             {  //2.maine kitne ko subscribe ker rakha hai
//                 $lookup: {
//                     from: "subscriptions",
//                     localField: "_id",
//                     foreignField: "Subscriber",//sarre documents me mere subsribers list me mera
//                     as: "subscibedto"          //channel ka naam dekh lo or to un sabko count ker lo
//                 }
//             },

//             { //3.ab newFields add ker re addFields operator se pehla subscriberscount(mere kitne subscribers hai)
//                 // dusra channelsubscribedcount(mere kitne channels ko ubscribe ker rakha hai)
//                 //   size ek predefined operator hai jo count ke lliye use hota hai
//                 $addFields: {//ye pipeline usemodel me subscriberscount or channelsubscribedtocount ko add kerga 
//                     subscriberscount: { $size: { $ifNull: ["$subscribers", []] } },
//                     channelsubscribedtocount: { $size: { $ifNull: ["$subscribedto", []] } }
//                     /*

// The issue is that the $size operator is being applied to a field that 
// does not exist or is not an array. In this case, it's likely that the subscribers 
//  or subscribedto field is missing or not an array.

//                        */
//                     , issubscribed: {// ye bataega ki user ne channel ko subscibe kiya hai ki nahi
//                         //issubscribed new field create ki hai humne ,ye boolean type ka hai

//                         //agar user login hai to uske pass _id hogi or agar vo _id subscribers ki list
//                         // me mil gai to means user ne channel ko subscibed ker rakha hai
//                         $in: [new mongoose.Types.ObjectId(req.user._id), "$subscribers.subscriber"],
//                         /*$in operator khud se hi true or false return kerta hai alag se mat likho
//                         agar meri id hogi uske subscibers list me to $in  true le dega nhi to false */
//                         // then: true,
//                         // else: false




//                     }
//                 }

//             },
//             {
//                 $project: {//hum ab final answare me kob konse fields ko return kerwana chahhte hai
//                     fullname: 1,
//                     username: 1,
//                     subscriberscount: 1,//abhi add kia
//                     channelsubscribedtocount: 1,//abhi add kiya
//                     issubscribed: 1,//abhi add kiya
//                     avatar: 1,
//                     coverimage: 1,
//                     email: 1,
//                     createdat: 1

//                 }
//             }


//         ])
//         console.log("hellouser")
//         if (!channel?.length) {
//             throw new apierror(404, "channel does not exist")
//         }
//         console.log("aggregate return kya ker ra hai", channel)
//         return res
//             .status(200)
//             .json(
//                 new apiresponse(200, channel[0], "User channel fetched sucessfully ")
//             )


//     } catch (error) {
//         throw new apierror(401, error?.message || "something went wronf while getting user channel profile")
//     }

// })

//    {
//  $lookup:{
//
//   from:<collection name>,
//   localield:<field_name>,
//   foreignield:<field_name>,
//    as:<output_field>
//         }
//      }
//
//req.user._id gives the string which is the of '655bc4d71fefd97f24bi' 
//when we give this id to moongoose then mongoose internally convert this
//into mongoDB object id which is in the form of _id:Objectid('655bc4d71fefd97f24bi') 
//.aggregation pipelines me mongoose automatically string ko objectId me nhi kerta
// convert hume manually kerna padta hai

//users ki watch history kaise get hogi video model se
//15:30 se dekh lo video(How to write sub piplines and routes) me overview mil zaega
const getuserchannelprofile = asyncHandler(async (req, res) => {
    if (!req.user._id) {
        throw new apierror("You must have to login to get the channel")
    }
    const { channel_name } = req.query;
    if (!channel_name) {
        throw new apierror(401, "username is not recived")
    }
    const user_channel = await Subscription.findOne({ channelname: channel_name })
    // console.log("user_channel = ",user_channel)
    const userid = await User.findOne({ _id: user_channel.channelownerid })
    console.log("userid = ", userid)
    const subscribercount = await Subscription.find({
        subscriber: { $in: [userid._id] }
    })
    const totalcount = await Video.find({
        owner: user_channel.channelownerid
    })
    if (totalcount.length === 0) {
        // throw new apierror(401, "No videos posted by the owner")
        return res
            .status(200)
            .json(new apiresponse(200, 0, " 0 channel details fetched successfully"))
    }
    const channel = await Subscription.aggregate([
        {
            $match: {
                channelname: channel_name
            }

        },
        {
            $addFields: {
                subscriberscount: { $size: "$subscriber" },
                issubscribed: {
                    $in: [new mongoose.Types.ObjectId(req.user._id), "$subscriber"],

                },
                channelid: user_channel._id,//_id of channel
                description: user_channel.description,
                coverimage: userid.coverimage,
                avatar: userid.avatar,
                username: userid.username,
                channelsubscribedtocount: subscribercount.length,
                totalvideos: totalcount.length,
            }
        },
        {
            $project: {
                channelid: 1,
                description: 1,
                channelname: 1,
                subscriberscount: 1,
                issubscribed: 1,
                coverimage: 1,
                avatar: 1,
                username: 1,
                avatar: 1,
                channelsubscribedtocount: 1,
                totalvideos: 1

            }
        }
    ])
    if (!channel.length) {
        throw new apierror(401, "channel not found ")
    }

    console.log("channel = ", channel)
    return res
        .status(200)
        .json(new apiresponse(200, channel[0], "channel details fetched successfully"))
})

const getwatchhistory = asyncHandler(async (req, res) => {
    //     const user = await User.aggregate([
    //         {
    //             $match: {
    //                 _id: new mongoose.Schema.Types.ObjectId(req.user._id)//humne manually string ko object Id me convert kiya hai 
    //             }
    //         },
    //         {
    //             $lookup: {//inside User model
    //                       from:"videos",
    //                      localField:"watchhistory",
    //                      foreignField:"_id",
    //                      as:"WatchHistory",//result hum User model me bane WatchHistory field me hi dikhna 
    //                                       //chahte hai isliye hune "WatchHistory" hi 
    //                                       // likha spelling dekh lena
    //                                       //(WathHistory field jo User model me haivo  Video model ke sarre fields ko contain kerga
    //                                       //videofile,thumnail,owner,file,descrption,duration,views,
    //                                       //ispublished,createdAt,updatedAt) tum isi lookup me  project lagaker 
    //                                       // keval selected fields ko  bhi dikha sakte ho

    //                      pipeline:[//Inside video model
    //                                  // ab main video model me hu usme ek field hai owner jo users hi ha
    //                         {       // jo user model ke id,username,fullname.email,vatar,coverimage ko 
    //                                 //store karega uske liye hume nested pipelines hi lagani padaegi
    //                             $lookup:{
    //                                  from:"User",
    //                                  localField:"owner",
    //                                  foreignField:"_id",
    //                                  as:"owner",//result hum videos model me bane owner field me hi dikhna 
    //                                            //chahte hai isliye hune "owner" hi likha spelling dekh lena
    //                                            //(owner field jo ki video model me hai vo Users model  ke
    //                                            //  sarre fields ko contain kerga and tum isi lookup me project lagaker
    //                                            // keval jo fields dikhani hai usse bhi dikha sakte ho

    //                                  pipeline:[//ab project ka kaam keval dikhane ka hota hai to
    //                                     {      //hum abhi project kispe lagana chahhte hai?
    //                                            //hum pro ject "owner" field me hi lagana chahte 
    //                                            // hai jo Users model ki sarre fields ko containe ker raha hai.......
    //                                            //Isliye hum abhi video model me hi hai
    //                                            //ha agar mai project ki jagah lookup lagata to ho saktha tha ki 
    //                                            //kisi or model ke kisi or field  me chale jata

    //                                            $project:{//ab  video model me bane "owner" field keval "User" model ki inhi
    //                                                      // 3 chizo ko contain ker raha hai
    //                                                 fullname:1,
    //                                                 email:1,
    //                                                 avatar:1,

    //                                              }
    //                                     }
    //                                  ]

    //                                     }


    //                         },

    //                         //ab $lookup me owne field hai lekin agregation pipeline me array
    //                         //return hota hai to frontend wale ko array me se fist value ko extract
    //                         //kerna hoga jo ki hard rahega
    //                         //to hum manually first value hi return ker dete hai taki usse  direct
    //                         //first value hi mile
    //                         {
    //                             $addFields:{
    //                                 owner:{//owner filed add kero or usme keval "owner" field hi ho
    //                                     $first:"owner"//first kyu use hota hai maine mobile 
    //                                                   //NOTES me screenshot save kia hai
    //                                       }
    //                             }
    //                         }
    //                               ]
    //                      } 

    //         }
    //     ])
    //     return res.
    //            status(200).
    //            json(new apiresponse(200,user[0].watchhistory,"WatchHistory fetched successfully"))

    // const { videoid } = req.query

    // const video = await User.findById(new mongoose.ObjectId(videoid))
    const userid = await req.user._id
    const user = await User.findById(userid)
    if (!user) {
        throw new apierror(401, "user not found")
    }

    user
    const match = await User.aggregate([
        {
            $match: { _id: user._id }
        },
        {
            $project:
            {
                watchhistory: 1,
                watchhistory_size: { $size: "$watchhistory" }
            }
        }
    ])

    if (!match) {
        throw new apierror(401, "Watchhistory not found of this user")
    }
    const watchhistory_array = []
    for (let i = 0; i < match[0].watchhistory.length; i++) {
        watchhistory_array.push(await Video.findById(match[0].watchhistory[i]))
    }
    const result = {}
    // result.name=match[0].name;
    // result.description=match[0].description;
    result.watchhistory_array = watchhistory_array;
    result.owner = req.user._id;
    result.name = (await User.findById(new mongoose.Types.ObjectId(req.user._id))).username

    // result.thumbnail=mathed_playlist[0].thumbnail;
    // result.createdAt=mathed_playlist[0].createdAt;
    // result.updatedAt=mathed_playlist[0].updatedAt;


    // console.log(result[0].watchhistory)
    console.log(result.watchhistory_array.length)
    return res
        .status(200)
        .json(new apiresponse(200, result, "watchhistory of this user"))

})

const pushinto_watchhistory = asyncHandler(async (req, res) => {
    const { videoid } = req.query
    const user = await User.findById(req.user._id)
    if (!user) {
        throw new apierror(401, "User not found")
    }
    const video = await Video.findById(new mongoose.Types.ObjectId(videoid))
    if (!video) {
        throw new apierror(401, "Video not found")
    }

    const present_already = await User.find(
        {
            _id: user._id,
            watchhistory: { $in: [new mongoose.Types.ObjectId(videoid)] }
        }
    )
    if (present_already.length === 0) {

        const result = await User.findByIdAndUpdate(user._id,
            {
                $addToSet: { watchhistory: video._id }
            },
            { new: true }
        )
        if (!result) {
            throw new apierror(401, "Something went wrong in adding the video to watch later")
        }
        const response = true
        // console.log(result)
        return res
            .status(200)
            .json(new apiresponse(200, response, "Video added to watch later"))

    }
    else {
        const result = await User.findByIdAndUpdate(user._id,
            {
                $pull: { watchhistory: video._id }
            },
            { new: true })

        if (!result) {
            throw new apierror(401, "Something went wrong in removing the video to watch later")
        }
        const response = false
        return res
            .status(200)
            .json(new apiresponse(200, response, "Video removed from watch later"))
    }


})
const getuserid = asyncHandler(async (req, res) => {
    const user = (req.user?._id)
    console.log(user)
    const userid = user._id
    return res.json({ userid })
})


const updateExistingusers = asyncHandler(async (req, res) => {
    try {
        const result = await User.updateMany(
            { category: { $exists: false } }, // Find documents without description
            { $set: { category: "No category provided" } } // Set default value
        );
        console.log(`Updated ${result.modifiedCount} category.`);
        return res
            .status(200)
            .json(new apiresponse(200, `Updated ${result.modifiedCount} category successfully`))
    } catch (error) {
        console.error("Error updating category:", error);
    }
})

/*
const searching = asyncHandler(async (req, res) => {
    const { findtext } = req.query;
    console.log("findtext = ",findtext) 

    if (!findtext || findtext.trim().length < 3) {
        throw new apierror(400, "Please enter at least 3 characters to search");
    }

    // Create regex patterns for all possible 3-character sequences
    const regexPatterns = [];
    const cleanFindText = findtext.trim();

    for (let i = 0; i <= cleanFindText.length - 3; i++) {
        const threeChars = cleanFindText.substring(i, i + 3);
        regexPatterns.push(new RegExp(threeChars, 'i')); // 'i' for case insensitive
    }

    // Build the $or conditions
    const orConditions = regexPatterns.map(pattern => ({
        $or: [
            { channelname: { $regex: pattern } },
            { description: { $regex: pattern } }
        ]
    }));
    // const orConditions2 = regexPatterns.map(pattern => ({
    //     $or: [
    //         { title: { $regex: pattern } },
    //         // { description: { $regex: pattern } }
    //     ]
    // }));
    const orConditions2 = regexPatterns.map(pattern => ({
        $or: [
            { title: { $regex: pattern } },
            { description: { $regex: pattern } }
        ]

    }));

    // Find videos that match any of the patterns in title
    const videos = await Video.find({
        $or: orConditions2
    });

    // Find channels that match any of the conditions
    const channels = await Subscriptions.find({
        $or: orConditions
    });

    if (channels.length===0 && videos.length===0) {
        const totalchannels = {}
        totalchannels.count = 0
        totalchannels.channels = null
        return res
            .status(200)
            .json(new apiresponse(200, totalchannels, `found  ${totalchannels.count}`))
        // throw new apierror(404, "No channels found matching your search");
    }
    const totalchannels = {}
    totalchannels.count = videos.length
    totalchannels.channels = channels
    totalchannels.videos = videos
    console.log("videos = ",videos)
    return res
        .status(200)
        .json(new apiresponse(200, totalchannels, `${totalchannels.count} results found`))
    // res.status(200).json({
    //     success: true,
    //     count: channels.length,
    //     data: channels
    // });
});

*/


// const searching = asyncHandler(async (req, res) => {
//     const { findtext } = req.query;
//     console.log("findtext = ", findtext);

//     if (!findtext || findtext.trim().length === 0) {
//         throw new apierror(400, "Please enter text to search");
//     }

//     const cleanFindText = findtext.trim().toLowerCase();
//     const searchWords = cleanFindText.split(/\s+/).filter(word => word.length > 0);
//     const minWordsToMatch = Math.ceil(searchWords.length * 0.2); // 0% threshold

//     // Get all videos first (since we need to process each one)
//     const allVideos = await Video.find({
//         $or: [
//             { title: { $exists: true, $ne: "" } },
//             { description: { $exists: true, $ne: "" } }
//         ]
//     });

//     // Filter videos where 80% of search words match in title/description
//     const matchedVideos = allVideos.filter(video => {
//         const targetText = `${video.title || ''} ${video.description || ''}`.toLowerCase();
//         const targetWords = targetText.split(/\s+/);

//         // Count how many search words appear in the target text
//         const matchedCount = searchWords.reduce((count, searchWord) => {
//             return targetWords.some(targetWord => targetWord.includes(searchWord)) 
//                 ? count + 1 
//                 : count;
//         }, 0);

//         return matchedCount >= minWordsToMatch;
//     });

//     // Same logic for channels
//     const allChannels = await Subscriptions.find({
//         $or: [
//             { channelname: { $exists: true, $ne: "" } },
//             { description: { $exists: true, $ne: "" } }
//         ]
//     });

//     const matchedChannels = allChannels.filter(channel => {
//         const targetText = `${channel.channelname || ''} ${channel.description || ''}`.toLowerCase();
//         const targetWords = targetText.split(/\s+/);

//         const matchedCount = searchWords.reduce((count, searchWord) => {
//             return targetWords.some(targetWord => targetWord.includes(searchWord)) 
//                 ? count + 1 
//                 : count;
//         }, 0);

//         return matchedCount >= minWordsToMatch;
//     });

//     if (matchedChannels.length === 0 && matchedVideos.length === 0) {
//         return res.status(200).json(
//             new apiresponse(200, {
//                 count: 0,
//                 channels: null,
//                 videos: null
//             }, "No matching results found")
//         );
//     }

//     return res.status(200).json(
//         new apiresponse(200, {
//             count: matchedVideos.length + matchedChannels.length,
//             channels: matchedChannels,
//             videos: matchedVideos
//         }, `${matchedVideos.length + matchedChannels.length} results found`)
//     );
// });


// const searching = asyncHandler(async (req, res) => {
//     const { findtext } = req.query;
//     console.log("findtext = ", findtext);

//     if (!findtext || findtext.trim().length === 0) {
//         throw new apierror(400, "Please enter text to search");
//     }

//     const cleanFindText = findtext.trim().toLowerCase();
//     const searchTerms = cleanFindText.split(/\s+/).filter(term => term.length > 0);
//     const minTermsToMatch = Math.ceil(searchTerms.length * 0.7); // At least 70% of search terms must match

//     // Get all videos
//     const allVideos = await Video.find({
//         $or: [
//             { title: { $exists: true, $ne: "" } },
//             { description: { $exists: true, $ne: "" } }
//         ]
//     });

//     // Fuzzy match function - checks if at least 70% of characters match
//     const fuzzyMatch = (searchTerm, targetWord) => {
//         if (searchTerm.length === 0 || targetWord.length === 0) return false;

//         // Exact match or contained within word
//         if (targetWord.includes(searchTerm)) return true;

//         // Check for 70% character match
//         const minMatchLength = Math.ceil(searchTerm.length * 0.7);
//         for (let i = 0; i <= searchTerm.length - minMatchLength; i++) {
//             const substring = searchTerm.substr(i, minMatchLength);
//             if (targetWord.includes(substring)) {
//                 return true;
//             }
//         }
//         return false;
//     };

//     // Filter videos where at least 70% of search terms match
//     const matchedVideos = allVideos.filter(video => {
//         const targetText = `${video.title || ''} ${video.description || ''}`.toLowerCase();
//         const targetWords = targetText.split(/\s+/).filter(word => word.length > 0);

//         // Count how many search terms match any word in the target text
//         const matchedTermsCount = searchTerms.reduce((count, searchTerm) => {
//             const hasMatch = targetWords.some(targetWord => 
//                 fuzzyMatch(searchTerm, targetWord)
//             );
//             return hasMatch ? count + 1 : count;
//         }, 0);

//         return matchedTermsCount >= minTermsToMatch;
//     });

//     // Same logic for channels
//     const allChannels = await Subscriptions.find({
//         $or: [
//             { channelname: { $exists: true, $ne: "" } },
//             { description: { $exists: true, $ne: "" } }
//         ]
//     });

//     const matchedChannels = allChannels.filter(channel => {
//         const targetText = `${channel.channelname || ''} ${channel.description || ''}`.toLowerCase();
//         const targetWords = targetText.split(/\s+/).filter(word => word.length > 0);

//         const matchedTermsCount = searchTerms.reduce((count, searchTerm) => {
//             const hasMatch = targetWords.some(targetWord => 
//                 fuzzyMatch(searchTerm, targetWord)
//             );
//             return hasMatch ? count + 1 : count;
//         }, 0);

//         return matchedTermsCount >= minTermsToMatch;
//     });

//     if (matchedChannels.length === 0 && matchedVideos.length === 0) {
//         return res.status(200).json(
//             new apiresponse(200, {
//                 count: 0,
//                 channels: null,
//                 videos: null
//             }, "No matching results found")
//         );
//     }

//     return res.status(200).json(
//         new apiresponse(200, {
//             count: matchedVideos.length + matchedChannels.length,
//             channels: matchedChannels,
//             videos: matchedVideos
//         }, `${matchedVideos.length + matchedChannels.length} results found`)
//     );
// });


const searching = asyncHandler(async (req, res) => {
    const { findtext } = req.query;
    console.log("findtext = ", findtext);

    if (!findtext || findtext.trim().length === 0) {
        throw new apierror(400, "Please enter text to search");
    }

    const cleanFindText = findtext.trim().toLowerCase();
    const searchTerms = cleanFindText.split(/\s+/).filter(term => term.length > 0);

    // Get all videos and channels
    const [allVideos, allChannels] = await Promise.all([
        Video.find({
            $or: [
                { title: { $exists: true, $ne: "" } },
                { description: { $exists: true, $ne: "" } }
            ]
        }),
        Subscriptions.find({
            $or: [
                { channelname: { $exists: true, $ne: "" } },
                { description: { $exists: true, $ne: "" } }
            ]
        })
    ]);

    // Enhanced matching algorithm with relevance scoring
    const calculateRelevance = (targetText, searchTerms, accuracy) => {
        const targetWords = targetText.toLowerCase().split(/\s+/).filter(word => word.length > 0);
        let score = 0;
        let matchedTerms = new Set();
        console.log("accuracy = ", accuracy)
        // Check each search term against all target words
        searchTerms.forEach(searchTerm => {
            targetWords.forEach(targetWord => {
                // Exact match bonus
                if (targetWord === searchTerm) {
                    score += 10;
                    matchedTerms.add(searchTerm);
                    return;
                }

                // Substring match
                if (targetWord.includes(searchTerm)) {
                    score += 5;
                    matchedTerms.add(searchTerm);
                    return;
                }

                // Fuzzy match with at least 70% characters
                // const minMatchLength = Math.ceil(searchTerm.length * 0.6);
                const minMatchLength = Math.ceil(searchTerm.length * accuracy);
                for (let i = 0; i <= searchTerm.length - minMatchLength; i++) {
                    const substring = searchTerm.substr(i, minMatchLength);
                    if (targetWord.includes(substring)) {
                        score += 3;
                        matchedTerms.add(searchTerm);
                        break;
                    }
                }
            });
        });

        // Bonus for matching all terms
        if (matchedTerms.size === searchTerms.length) {
            score += 20;
        }
        // Bonus for matching term order
        if (targetText.toLowerCase().includes(searchTerms.join(' '))) {
            score += 15;
        }

        return score;
    };

    // Process videos with relevance scoring
    let accuracy = 0.9
    for (let i = 0; i < 4; i++) {
        let targetText
        var scoredVideos = allVideos.map(video => {
            targetText = `${video.title || ''} ${video.description || ''}`;
            const relevance = calculateRelevance(targetText, searchTerms, accuracy);
            return { ...video.toObject(), relevance };
        }).filter(item => item.relevance > 0)
            .sort((a, b) => b.relevance - a.relevance);
        if (scoredVideos.length !== 0) {
            break;
        }
        console.log("scoredVideos.length = ", scoredVideos.length)
           accuracy=accuracy-0.1
        calculateRelevance(targetText, searchTerms, (accuracy))
    }

    
    // Process channels with relevance scoring
    const scoredChannels = allChannels.map(channel => {
        const targetText = `${channel.channelname || ''} ${channel.description || ''}`;
        const relevance = calculateRelevance(targetText, searchTerms, 0.7);
        return { ...channel.toObject(), relevance };
    }).filter(item => item.relevance > 0)
        .sort((a, b) => b.relevance - a.relevance);

    if (scoredChannels.length === 0 && scoredVideos.length === 0) {
        return res.status(200).json(
            new apiresponse(200, {
                count: 0,
                channels: null,
                videos: null
            }, "No matching results found")
        );
    }

    console.log("scoredVideos", scoredVideos)

    return res.status(200).json(
        new apiresponse(200, {
            count: scoredVideos.length + scoredChannels.length,
            channels: scoredChannels,
            videos: scoredVideos,
            searchTerms // For debugging
        }, `${scoredVideos.length + scoredChannels.length} results found`)
    );
});

// const updateusercoverimage
// export {loginuser}
// export {registeruser}
export {
    registeruserandcreatechannel,
    loginuser,
    logoutuser,
    refreshaccesstoken,
    changecurrentpassword,
    getcurrentuser,
    updateaccountdetails,
    updateuseravatar,
    updateusercoverimage,
    getuserchannelprofile,
    getwatchhistory,
    getuserid,
    loggedinusers,
    pushinto_watchhistory,
    updateExistingusers,
    searching
}