import Router from  "express"
import { upload } from "../middlewares/multer.js"
import verifyJWT from "../middlewares/authmiddleware.js"
import {post_tweet,edit_tweet,delete_tweet,get_all_tweets} from "../controlers/tweets.control.js"
const router=Router();

router.route("/post_tweet").post(
    verifyJWT,
    upload.single("tweet")
    ,post_tweet
)
router.route("/edit_tweet").post(
    verifyJWT,
    upload.single("new_image"),
    edit_tweet
)
router.route("/delete_tweet").delete(
    verifyJWT,
    delete_tweet
)
router.route("/get_all_tweets").get(
    verifyJWT,
    get_all_tweets
)
export default router