import mongoose from "mongoose";
import { DB_NAME } from "../constants.js";
// import {user} from "../models/user.model.js"
// import MONGODB_URL from 'dotenv'
const connectDB=async()=>{
    
try{
//    console.log(`${MONGODB_URL}`)

// console.log(process.env)

const connectionINstance=await mongoose.connect(`${process.env.MONGODB_URL}/${DB_NAME}`);   
console.log("jelloj") 
console.log(`\nMongoDB connected !! DB HOST :${connectionINstance.connection.host}`);//jaha pe humara DB connect ho rah hai vo jagah show hogi isse

// mongoosenhume ek object return kerta hai S
// connection hone ke baad use hum connectionInstance 
// me store kerlenge| 
}
catch(error){
    // console.log("ERROR")
    console.log("MONGODB connection error",error);
    // process.exit(1);
}

}
export default connectDB;