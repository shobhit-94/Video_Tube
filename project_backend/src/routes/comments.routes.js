import Router from  "express"
import { upload } from "../middlewares/multer.js"
const router=Router();
import verifyJWT from "../middlewares/authmiddleware.js";
import {getallvideocomments,postcomment,deletecomment,editcomment,
    comment_reply,like_in_repliedof_reply_comment,dis_like_in_repliedof_reply_comment,
    edit_comment_reply,getallrepliedcomment_ofmaincomment,delete_repliedof_reply_comment
} from "../controlers/comments.control.js"
router.route('/getall-video-comments').get(
    verifyJWT,
    getallvideocomments
)

router.route('/post-comment').post(
    verifyJWT,
    postcomment 
)
router.route('/get-all-videocomments').get(
    verifyJWT,
    getallvideocomments
)
router.route('/delete-comment').delete(
    verifyJWT,
    deletecomment
)
router.route('/edit-comment').post(
    verifyJWT,
    editcomment
)
router.route('/comment_reply').post(
    verifyJWT,
    comment_reply
)
router.route('/like_in_repliedof_reply_comment').post(
    verifyJWT,
    like_in_repliedof_reply_comment
)
router.route('/dis_like_in_repliedof_reply_comment').post(
    verifyJWT,
    dis_like_in_repliedof_reply_comment
)
router.route('/edit_comment_reply').post(
    verifyJWT,
    edit_comment_reply
)
router.route('/getallrepliedcomment_ofmaincomment').get(
    verifyJWT,
    getallrepliedcomment_ofmaincomment
)
router.route('/delete_repliedof_reply_comment').delete(
    verifyJWT,
    delete_repliedof_reply_comment
)

export default router