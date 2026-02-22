import Router from "express"
import { upload } from "../middlewares/multer.js"
import {
    liveprogress,
    uploadvideo, getallvideos,
    search_by_username, getvideoid
    , updatvideo, deletevideo, likevideo,
    totalvideos_count, likedislikecount,
    update_dislikecount_and_status, dislikevideo,
    updateExistingVideos, deleteAllVideos, gettotalvideos,
    gettotallikevideos, myvideos
}
    from "../controlers/video.control.js"
// import verifyJWT from "../middlewares/authmiddleware.js"

const router = Router();
import verifyJWT from "../middlewares/authmiddleware.js";


router.route('/liveprogress').get(

    liveprogress
)
router.route('/upload-video').post(verifyJWT,
    upload.fields([
        {
            name: "thumbnail",
            maxcount: 1

        },
        {
            name: "videofile",
            maxcount: 1
        }
    ]), uploadvideo
)
router.route('/get-all-videos').get(
    verifyJWT,
    getallvideos
)
router.route('/c/one').get(
    verifyJWT,
    search_by_username
)
router.route('/get-video-id').get(
    verifyJWT,
    getvideoid
)
router.route('/myvideos').get(
    verifyJWT,
    myvideos
)
router.route('/gettotalvideos').get(
    verifyJWT,
    gettotalvideos
)
router.route('/updatvideo').post(
    verifyJWT,
    upload.single('thumbnail'),
    updatvideo
)

router.route('/delete-video').delete(
    verifyJWT,
    deletevideo
)

router.route('/deleteall-video').delete(
    verifyJWT,
    deleteAllVideos
)
router.route('/likevideo').post(
    verifyJWT,
    likevideo
)
router.route('/dislikevideo').post(
    verifyJWT,
    dislikevideo
)
router.route('/totalvideos_count').post(
    verifyJWT,
    totalvideos_count
)
router.route('/likedislikecount').get(
    verifyJWT,
    likedislikecount
)
router.route('/update_dislikecount_and_status').post(
    verifyJWT,
    update_dislikecount_and_status
)
router.route('/updateExistingVideos').post(
    verifyJWT,
    updateExistingVideos
)
router.route('/gettotallikevideos').get(
    verifyJWT,
    gettotallikevideos
)




export default router
