import express from 'express';
import cors from "cors";
import cookieParser from "cookie-parser"//taki hum user ke browser ki cookie ko read or set ker pae
// import compression from 'compression';
const app=express()
import https from'https'
https.globalAgent.maxHeaderCount = 2000
https.globalAgent.maxHeaderSize = 10000000;
console.log(`http.globalAgent.maxHeaderSize = ${https.globalAgent.maxHeaderSize}`)
import dotenv from "dotenv";
dotenv.config()
import path from 'path';
import { dirname } from 'path';
// import  fileURLToPath  from 'url';
import { fileURLToPath } from 'url';
import fs from 'fs';
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/*
const certPath = path.join(__dirname, 'cert', 'cert.pem');
const keyPath = path.join(__dirname, 'cert', 'key.pem');
*/
const certPath = path.join(__dirname,'cert', '127.0.0.1+1.pem');
const keyPath = path.join(__dirname,'cert', '127.0.0.1+1-key.pem');

console.log("SSL Key Path:", keyPath);
console.log("SSL Cert Path:", certPath);

const sslserver = https.createServer({
    key: fs.readFileSync(keyPath),
    cert: fs.readFileSync(certPath)
}, app);
// sslserver.listen(8003,()=>{
//     console.log("secure server on port 8003")
// })
// const agent=new http.Agent({
//     maxHeaderCount:1000,
//     maxHeadersSize:1048576
// });
// app.use((req,res,next)=>{a
//     req.agent=agent;
//     next()
// })

// app.use((req, res, next) => {
//     req.headers['content-length'] = 10000000; // 10 MB
//     next();
//   });
app.use((req, res, next) => {
    try {
        if (!req.secure) {
            return res.redirect(`https://${req.headers.host}${req.url}`);
        }
        next();
    } catch (error) {
        throw new apierror(401,error?.message||"!req.secure error")
    }
});
app.set("trust proxy", 1);
app.use(cors(
    {
        // origin:process.env.CORS_ORGIN,
        origin:"http://127.0.0.1:5500",
        // origin:"https://localhost:8002",
    
        credentials:true
    }
))/*
app.use(cors({
    origin: (origin, callback) => {
        // List of allowed origins
        const allowedOrigins = [
            'https://localhost:8002',
            'http://127.0.0.1:5500',
            'http://localhost:5500' // often used by Live Server
        ];

        // Allow requests with no origin (like mobile apps or Postman)
        if (!origin) return callback(null, true);

        if (allowedOrigins.includes(origin)) {
            return callback(null, true);
        }

        return callback(new Error('Not allowed by CORS'));
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
}));*/
//NOTE->data aa sakta hai
//1.URL se
//2.JSON se

//hum limit laga re hai ki bas isse zyada request na aae
app.use(express.json({limit:"100mb"}))//means ab hum json data request ko bhi accpet kerungna
app.use(express.urlencoded({extended:true,limit:"100mb"}))//means ab hum url-encoded data request ko bhi accpet kerungna
// ab hum object nesting kersaskte hai extented true kerke
// app.use(compression())
app.use(express.static("uploads"))
app.use(cookieParser())

//routes importing

// import userrouter from './routes/user.routes.js'
//routes decalartion
import userrouter from '../src/routes/user.routes.js'
app.use("/api/v1/users",userrouter)
//http://localost:8000/api/v1/users asa chalega ye
//iske baad ye user.routes.js me jaega vaha pe ise pata
//chalega ki aga kis route pe bhezna hai
// -----------------------------------------------------


import videorouter from '../src/routes/video.routes.js'
app.use("/api/v1/videos",videorouter)
//http://localost:8000/api/v1/videos asa chalega ye
//iske baad ye video.routes.js me jaega vaha pe ise pata
//chalega ki aga kis route pe bhezna hai
// -----------------------------------------------------


import commentsrouter from "../src/routes/comments.routes.js"
app.use("/api/v1/comments",commentsrouter)
//http://localost:8000/api/v1/comments asa chalega ye
//iske baad ye comments.routes.js me jaega vaha pe ise pata
//chalega ki aga kis route pe bhezna hai

import healthrouter from "../src/routes/health.routes.js"
app.use("/api/v1/healthcheck",healthrouter)



import likeroutes from "../src/routes/like.routes.js"
app.use("/api/v1/likeroutes",likeroutes)

import tweetroutes from "../src/routes/tweets.routes.js"
app.use("/api/v1/tweets",tweetroutes)



import playistroutes from "../src/routes/playlist.routes.js"
app.use("/api/v1/playlist",playistroutes)


import subscrptionroutes from "../src/routes/subscrption.routes.js"
import { apierror } from './utils/apierror.js';
app.use("/api/v1/subscrption",subscrptionroutes)
//agar asi requst aa gai 
//for-exinstagram bina login kere hi photo,video dekhne ki
// inhi san chizo ko check kerne ke liye middlware lagna jaruri hai

// export  {app,sslserver}
export  {app,sslserver}