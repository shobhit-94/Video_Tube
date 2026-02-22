import Router from  "express"
import { upload } from "../middlewares/multer.js"
import { togglevideolike}
           from "../controlers/like.controls.js"
import verifyJWT from "../middlewares/authmiddleware.js"

const router=Router();

router.route("/togglevideolike").post(
    verifyJWT,
    togglevideolike
)
export default router