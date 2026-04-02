import express from "express";
import { ownerLogin } from "../controllers/authController.js";

const router = express.Router();

router.post("/login", ownerLogin);

export default router;