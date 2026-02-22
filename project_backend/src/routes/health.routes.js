import Router from  "express"
import { upload } from "../middlewares/multer.js"
const router=Router();
import verifyJWT from "../middlewares/authmiddleware.js";
import {healthcheck}from "../controlers/systemhealth.control.js"
router.route("/health-check").get(
    verifyJWT,
    healthcheck
)

export default router