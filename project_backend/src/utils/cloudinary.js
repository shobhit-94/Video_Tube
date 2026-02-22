import { v2 as cloudinary } from 'cloudinary';
import fs from 'fs';

import dotenv from 'dotenv'
import apiresponse from '../utils/apiresponse.js';
// import { setUploadProgress } from '../../global.js';
// const { setProgress } = require('../../global.js'); // import setProgress
import progressStore from '../../global.js';
const { setProgress,getCurrentUploadId  } = progressStore;

dotenv.config()
// Configuration
cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET // Click 'View API Keys' above to copy your API secret
});
console.log("Cloudinary Config:", cloudinary.config());


// cloudinary.config({ 
//     cloud_name:'dtwum0khh', 
//     api_key:'474421629897981', 
//     api_secret: '9AuJCJS04qnrXgE2Jb0-9ABHMxs'// Click 'View API Keys' above to copy your API secret
// });
//   console.log(dotenv)


// const path = require('path');
import path from 'path'

const uploadoncloudinary = async (localfilepath) => {
    try {
        if (!localfilepath) {
            console.log("Path not exist");
            return null;
        }

        console.log("Uploading started...");

        const fileSize = fs.statSync(localfilepath).size;
        const readStream = fs.createReadStream(localfilepath);
        let uploadedBytes = 0;
        let lastLoggedPercent = 0;
        const startTime = Date.now();

        return await new Promise((resolve, reject) => {
            const cloudStream = cloudinary.uploader.upload_stream(
                { resource_type: 'auto',
                    timeout: 600000 // ⏱️ 10 minutes in millisecondsG
                 },
                (error, result) => {
                    if (error) {
                        console.log("Cloudinary error:", error);
                        reject(error);
                    } else {
                        console.log("\nUpload complete!");
                        console.log("Cloudinary URL:", result.url);
                        resolve(result);
                    }
                }
            );

            readStream.on('data', (chunk) => {
                uploadedBytes += chunk.length;
                const percent = Math.floor((uploadedBytes / fileSize) * 100);

                const elapsed = (Date.now() - startTime) / 1000;
                const speed = uploadedBytes / elapsed; // bytes per sec
                const timeLeft = (fileSize - uploadedBytes) / speed;
                // const uploadId = 'abc123';
                const uploadId = getCurrentUploadId();
                if (uploadId&&percent !== lastLoggedPercent && percent % 5 === 0) {
                    lastLoggedPercent = percent;
                    console.log(`Uploading: ${percent}% | Estimated time left: ${timeLeft.toFixed(1)}s`);
                    
                    setProgress(uploadId, percent); // Save to shared progress store
                    // if (typeof onProgress === 'function') {
                    //     onProgress(percent, timeLeft);
                    // }

                }
            });

            readStream.pipe(cloudStream);
        });

    } catch (error) {
        console.log("Error during upload:", error);
        return null;
    }
};
/*
const uploadoncloudinary=async(localfilepath)=>{
      try{
          // console.log(`path is ${localfilepath}`)
          
          if(!localfilepath)//if path not exist
             { 
              // console.log('helloGclouad')
          console.log("path not exist")
              return null
          
          }
          console.log('helloGclouad')
          //upload file on cloudinary
          // console.log(`path is that ${localfilepath}`)
          const response= await cloudinary.uploader.upload(localfilepath,{resource_type:'auto'})
      //   const response= await cloudinary.uploader.upload(localfilepath,{resource_type:'image'})
      //   const response= await cloudinary.uploader.upload(localfilepath,{folder:'uploads'})
      console.log("!!taha tak")
      // const response= await cloudinary.uploader
      //   .upload('https://res.cloudinary.com/demo/image/upload/getting-started/shoes.jpg', {
      //     folder: '',
      //     resource_type: 'image'})
         
        console.log(`Response is ${response.url}`)
       
        return response;
      }
      catch(error){
          // fs.unlinkSync(localfilepath)//remove the locally saved temporary 
                  console.log(`error hai ${error}`)                 //file as the upload operation got failed
             return null
         }
  }*/




// Configure Cloudinary with performance options
/*
const uploadoncloudinary = async (localfilepath) => {
    try {
        if (!localfilepath) {
            console.log("Path does not exist");
            return null;
        }

        // Determine resource type based on file extension
        const resourceType = localfilepath.match(/\.(mp4|mov|avi|mkv)$/i) 
            ? 'video' 
            : 'auto';

        // Upload with optimized settings
        const response = await cloudinary.uploader.upload(localfilepath, {
            resource_type: resourceType,
            chunk_size: 6000000, // 6MB chunks for better throughput
            eager_async: true,
            use_filename: true,
            unique_filename: false,
            timeout: 60000
        });

        console.log(`File uploaded successfully: ${response.url}`);
        return response;
    } catch (error) {
        console.error(`Upload error: ${error.message}`);
        
        // Clean up local file if upload fails
        try {
            if (fs.existsSync(localfilepath)) {
                fs.unlinkSync(localfilepath);
            }
        } catch (cleanupError) {
            console.error(`File cleanup error: ${cleanupError.message}`);
        }
        
        return null;
    }
};
*/

const deletefromcloudinary = async (public_id) => {
    if (!public_id) {
        console.log("public id does not exist")
    }
    await cloudinary.uploader.destroy(public_id)
    //  throw new apiresponse(200,"old file deted successfully")

}


export { uploadoncloudinary, deletefromcloudinary }