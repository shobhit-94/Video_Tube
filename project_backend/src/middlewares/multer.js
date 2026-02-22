//https://github.com/expressjs/multer#readme
//multer ka readme pado  npm multer se mila ye link
//isi page pe niche diskstorage likha hai
//hum diskstorage use karenge 
import multer from "multer"
import path from "path"
// const app=express()
// // iskko asitis copy kerlo waha se
const storage = multer.diskStorage({
    destination:(req, file, cb)=>{
  
//       // app.use(express.static('/public_temp'))
console.log(":helloGkaiseho")
       cb(null, "./uploads/")//yaha pe apna public_temp me temp ka path dedo
  console.log(":helloGkaise")
    },
    filename:(req, file, cb)=>{
//     //   const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9)
//     cb(null,`${Date.now()}-${ file.originalname}`)

//  return cb(null,`${file.originalname}`)
const uniqueName = Date.now() + '-' + file.fieldname + path.extname(file.originalname);
cb(null, uniqueName); // Custom file name
console.log("multer")    
}
  })

  export const upload = multer({ storage })//bas export likhdo 
  // export const upload = multer({ dest: 'uploadimg/' });
  // export const upload=multer({
  //   storage,
  // })
  