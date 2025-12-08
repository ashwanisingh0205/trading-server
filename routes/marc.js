import express from "express";
import admission from "../controller/marc/admission.js";
import admission_highlight from "../controller/marc/admission_highlight.js";
import patient_list from "../controller/marc/patient_list.js";
const router = express.Router();

router.get("/admission",admission);
router.get("/admission_highlight",admission_highlight);
router.get("/patient_list",patient_list);

export default router;