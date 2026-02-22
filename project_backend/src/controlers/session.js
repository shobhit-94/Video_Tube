import session from "express-session";
import express from "express"
const app=express()
import dotenv from "dotenv"
dotenv.config()
app.use(session({
    secret:123456789,
    resave:false,
    saveUnlimited:true,
    cookie:{secure:false}
}))