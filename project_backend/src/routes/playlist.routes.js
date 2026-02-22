import Router from  "express"
import { upload } from "../middlewares/multer.js"
import verifyJWT from "../middlewares/authmiddleware.js"
import {createplaylist,addsongtoplaylist,deletesongsfromplaylist,
    getallplaylistofuser,getuserplaylistbyid,deleteplaylist,delete_videofrom_playlist
} from "../controlers/playlist.control.js"
const router=Router();

router.route("/createplaylist").post(
    
    verifyJWT,
    createplaylist
)
router.route("/addsongtoplaylist").post(
    verifyJWT,
    addsongtoplaylist
)
router.route("/deletesongsfromplaylist").post(
    verifyJWT,
    deletesongsfromplaylist

)
router.route("/getallplaylistofuser").get(
    verifyJWT,
    getallplaylistofuser
)
router.route("/getuserplaylistbyid").get(
    verifyJWT,
    getuserplaylistbyid
)
router.route("/deleteplaylist").delete(
    verifyJWT,
    deleteplaylist
)
router.route("/delete_videofrom_playlist").delete(
    verifyJWT,
    delete_videofrom_playlist
)
export default router