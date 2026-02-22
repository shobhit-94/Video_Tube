// require ('dotenv').config({path:'./env'})
import dotenv from 'dotenv'
import connectDB from "./db/db.js";

import {app,sslserver} from "../src/app.js"//asa hi curly bracket me app ko import kernra nahi to khuch dikkat aari hai
// import express from "express"//express s app kko import mat kerna
// const app=exress()

/*ye lecture  How to connect databse in MERN with debugging  40.52 wali video me  */

dotenv.config({
    path:'./.env'
})
// console.log(process.env.MONGODB_URL)
connectDB()


.then(()=>{
   
   sslserver.listen(process.env.PORT||8000,()=>{
      console.log(`Server is running at port:${process.env.PORT}`)
   })
   // sslserver.listen(8003,()=>{
   //       console.log("secure server on port 8002")
   // })
   
})
.catch((error)=>{
   console.log("MONGO db connection failure",error)
})



// console.log(dotenv)


/*Ye wali approach me hum sara kaam index.js me hi connect ker re hai*/
/*professional approach me hum  db folder me mongoose ka databse connect kerenge
or yaha use import rahenge jisse code clean rahega */
/* import mongoose from "mongoose";
 import {DB_NAME} from "./constants.js"

import express from "express"
const app=express()

const connectDB=async()=>{
   try{
 await mongoose.connect(`${process.env.MONGODB_URL}/${DB_NAME}`)
 app.on("error",(error)=>{
    console.log("Error on process:",error)
    throw error
 })  

 app.listen(process.env.PORT,()=>{
   console.log(`App is listening on port ${process.env.PORT}`) 
 })
}
   catch(error){
    console.log(`error:${error}`)
   } 
};
connectDB()*/