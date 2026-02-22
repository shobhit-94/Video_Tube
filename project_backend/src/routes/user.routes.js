import { Router } from "express";
import {
  loginuser, logoutuser, registeruserandcreatechannel, refreshaccesstoken,
  changecurrentpassword, getcurrentuser, updateaccountdetails,
  updateuseravatar, updateusercoverimage, getuserchannelprofile,
  getwatchhistory, getuserid, pushinto_watchhistory,updateExistingusers,searching
} from "../controlers/user.control.js"
import { upload } from "../middlewares/multer.js"
const router = Router();
import verifyJWT from "../middlewares/authmiddleware.js";

// app.js rouotes wali line ke baad  ye wali line chalgi
//---->(imp line) router.route("/register").post(registeruser)//jaise hi ye line likhoge to 2nd line apne aap aa jaegi
//link me agar register laga hoga to uske baad (registeruser) method call ho jaega

//INcluding multer middle wa    re in line 7 jo registeruser() se just pehle chalega

// router.route('/upload').post(
// upload.fields([
//       {
//           name:"avatar",
//           maxcount:1//ek bari me max kitne avatar le sakta hai
//       },                       //hum frontend me 2 chiz le re hai avatar,coverimage to usse pehle hum localstorage ma
//       {                        // save kernge multer ki help se
//           name:"coverimage",
//           maxcount:1

//       }

//   ]),registeruser
// )

router.route('/register').post(
  upload.fields([
    {
      name: "avatar",
      maxcount: 1//ek bari me max kitne avatar le sakta hai
    },                       //hum frontend me 2 chiz le re hai avatar,coverimage to usse pehle hum localstorage ma
    {                        // save kernge multer ki help se
      name: "coverimage",
      maxcount: 1

    }

  ]), registeruserandcreatechannel
)

// app.post('/upload', upload.fields([
//   { name: 'coverimage', maxCount: 1 }, // Field name: 'file1', allows only 1 file
//   { name: 'avatar', maxCount: 1 }  // Field name: 'file2', allows only 1 file
// ]), (req, res) => {
//   try {
//     res.send({

//       message: 'Files uploaded successfully',
//       files: req.files, // Details of the uploaded files
//     });
//   } catch (err) {
//     res.status(500).send({ message: 'File upload failed', error: err.message });
//   }
// },registeruser);

router.route('/login').post(
  loginuser
)

//verifyJWT middleware hai jo auth.middlewares.js me hai
// ye us file me last me isliye next() layaga tha jissse
//control middleware ko excute kerna ke baad logoutuser() method 
//run kerwana start kerega
router.route('/logout').post(
  verifyJWT,
  logoutuser)


//isme verifyJWT middleware ki need nahi hai
// humne sara kaam refreshaccesstoken() me hi ker liya hai
router.route('/refresh-token').post(
  verifyJWT,
  refreshaccesstoken
)

router.route('/change-password').post(
  verifyJWT,
  changecurrentpassword
)
router.route('/get-current-user').get(
  verifyJWT, getcurrentuser
)
router.route('/update-account-details').post(
  verifyJWT, updateaccountdetails
)
router.route('/update-avatar').post(
  //  { console.log("hello")},
  // upload.single({name:"avatar",maxcount:1}),
  verifyJWT,
  upload.single('avatar'),//upload multer hai
  updateuseravatar
)

router.route('/update-coverimage').post(
  verifyJWT,
  upload.single("coverimage"),//upload multer hai
  updateusercoverimage
)
// Note->getuserchannelprofile me hum params me se user_name
//le re hai ..first line me dekho  ..jab bhi paramas me
//  se data lo to route me ye likhna 
// hi hoga->("/c/:") then colon ke baad jo paramas ki value
//ko store ker raha hai vo data likho ..yaha pe user_name hai
router.route("/getuserchannelprofile").get(
  verifyJWT,
  getuserchannelprofile
)
router.route('/watch-history').get(
  verifyJWT,
  getwatchhistory
)
router.route('/get-user-id').get(
  getuserid

)
router.route('/pushinto_watchhistory').post(
  verifyJWT,
  pushinto_watchhistory
)
router.route('/updateExistingusers').post(
  verifyJWT,
  updateExistingusers
)
router.route('/searching').get(
  searching
)


export default router//deault matlab jaha pe ye import hoga vaha hum man chaha naam de sakte hai 
//import userrouter from './routes/user.routes.js'  ise dekho yaha pe humne appni taraf se naam diya hai
//ye tabhi possible ho paya hai kyuki yaha pe himne (default) likha hai