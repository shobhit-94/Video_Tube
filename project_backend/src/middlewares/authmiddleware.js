import { asyncHandler } from "../utils/asyncHandler.js";
import jwt from "jsonwebtoken"
import User from "../models/user.model.js"
import { apierror } from "../utils/apierror.js";
import dotenv from "dotenv";
dotenv.config()
import { upload } from "../middlewares/multer.js"
// import { JsonWebTokenError } from "jsonwebtoken";
// time:40:00 se bataya hai


// NOte -isme (next) wla parameter bhi lagagega

const verifyJWT = asyncHandler(async (req, res, next) => {
  //ye line readme.md me 105 line pe hai samzho chatgpt se hai
  try {
    /*
    {
    The error "Access denied. No token provided" occurs because the token variable is undefined or null.
In your code, the token variable is assigned a value from either the cookies or the Authorization header:


const token = req.cookies[`accesstoken_${loggedinusers}`] || req.header("Authorization")?.replace("Bearer ", "");

The issue is that req.cookies.loggedinusers is a string containing multiple user IDs, separated by commas. When you use this string to construct the cookie name, it results in a cookie name like accesstoken_67a885f2a83e29120f208475,67a881f68a7c8c56d144429d,67a886caa83e29120f208485,67a88730a83e29120f20848d.
However, it's unlikely that you have a cookie with this exact name. Instead, you probably have separate cookies for each user, named something like accesstoken_67a885f2a83e29120f208475, accesstoken_67a881f68a7c8c56d144429d, etc.
To fix this issue, you need to modify your code to handle the multiple user IDs in req.cookies.loggedinusers. One possible solution is to iterate over the user IDs, construct the cookie name for each one, and check if the corresponding cookie exists. Here's an example:


const loggedinusers = req.cookies.loggedinusers;
const userIds = loggedinusers.split(',');

let token;
for (const userId of userIds) {
token = req.cookies[`accesstoken_${userId}`];
if (token) break;
}

if (!token) {
token = req.header("Authorization")?.replace("Bearer ", "");
}

if (!token) {
throw new apierror(401, "Access denied. No token provided");
} 


This code splits the loggedinusers string into an array of user IDs, then iterates over the array to find the first user ID that has a corresponding accesstoken cookie. If no such cookie is found, it falls back to checking the Authorization header.
    
    }
    */

    // console.log('Cookies:', req.cookies);
    /*console.log("loggedinusers",req.cookies.loggedinusers)
    if (!req.cookies.loggedinusers) {
        throw new apierror(401, "Access denied. No loggedinusers found");
      }
    const loggedinusers = req.cookies.loggedinusers;
    if (typeof loggedinusers !== 'string') {
        throw new apierror(401, "Access denied. loggedinusers must be a string");
      }
    const userIds = loggedinusers.split(',');

    let token;
    for (const userId of userIds) {
        token = req.cookies[`accesstoken_${userId}`];
        if (token) break;
    }

    if (!token) {
        token = req.header("Authorization")?.replace("Bearer ", "");
    }

    if (!token) {
        throw new apierror(401, "Access denied. No token provided");
    }*/
    //Note->
    // This code splits the loggedinusers string into an array of user IDs, then iterates over the array to find the first 
    // user ID that has a corresponding accesstoken cookie. If no such cookie is found, it falls back to checking the Authorization header.
    /*const loggedinusers=req.cookies.loggedinusers;
    console.log("loggedinusers",loggedinusers)
    const token= req.cookies[`accesstoken_${loggedinusers}`]||
    req.header("Authorization")?.replace("Bearer ","");
*/
    const token = req.cookies?.accesstoken ||//yaha pe cookie le rahu jo user.control.js me last me set kithi
      //https://jwt.io/introduction (ye pado Authorization ke baare me)    

      req.header("Authorization")?.replace("Bearer ", "")//agar mobile se cookie set ki hotous case me
    //
    console.log("Cookies:", req.cookies);
    if (!token) {
      throw new apierror(401, "Access denied. No token provided ")
    }

    //  console.log(req.cookies)   
    // verify accesstoken of user with accesstoken stored in a database                                         
    const decodedtoken = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET)//ye humne user.control.js me bhi refreshtoken
    //ko verify kerne ke liye lagaya tha
    // refreshaccesstoken() me
    const user = await User.findById(decodedtoken?._id).select
      ("-password  -refreshtoken")
    //user.model.js me genratedaccesstoken() me humne ek field _id 
    //liya tha to hum usi _id se  user ko find ker re hai
    //  User schema me or jaise hi vo milhe to usme se
    //  passowrd or refreshtoken hata ke bhez do  

    if (!user) {//next video (discuss about frontend) 
      throw new apierror(401, "Invalid Access Token")
    }

    req.user = user

    console.log("here")

    next()
  } catch (error) {
    throw new apierror(401, error?.message || "Invalid Access Token")
  }
})





export default verifyJWT

/*
What your code is doing

In your middleware, you wrote:

req.header("Authorization")?.replace("Bearer", "")


Now imagine the header string:

"Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6..."


If you just .replace("Bearer", ""), the result will be:

" eyJhbGciOiJIUzI1NiIsInR5cCI6..."   <-- notice the space at the start


That extra leading space makes jwt.verify() fail because the token is no longer valid.

Correct way

To remove Bearer (with the space):

req.header("Authorization")?.replace("Bearer ", "")


This way, the string becomes:

"eyJhbGciOiJIUzI1NiIsInR5cCI6..."   <-- clean token

*/