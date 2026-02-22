import Router from  "express"
import { upload } from "../middlewares/multer.js"
import verifyJWT from "../middlewares/authmiddleware.js"
const router=Router();
import  {subscribed_done,create_channel,
    getsubscribercount,updateExistingSubscriptions,
    gettotalchannels,
    getchanneldetails
} from "../controlers/subscription.control.js"
router.route("/subscribed_done").post(
    verifyJWT,
    subscribed_done
)   
router.route("/create_channel").post(
    verifyJWT,
    create_channel
)   
router.route("/getsubscribercount").get(
    verifyJWT,
    getsubscribercount
)   
router.route("/updateExistingSubscriptions").post(
    verifyJWT,
    updateExistingSubscriptions
)   
router.route("/gettotalchannels").get(
    verifyJWT,
    gettotalchannels
)   
router.route("/getchanneldetails").get(
    verifyJWT,
    getchanneldetails
)   


export default router