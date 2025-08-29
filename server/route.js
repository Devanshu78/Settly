import { Router } from "express";
import { authMiddleware } from "./middleware.js";
import {
  registerUser,
  loginUser,
  getUser,
  logoutUser,
} from "./controllers/userController.js";

import {
  newDoc,
  getDocs,
  updateDoc,
  deleteDoc,
  getDocSummary,
  getDocsTags,
  getDocSearch,
  getDocQA,
} from "./controllers/docController.js";

const router = Router();

router.route("/registeruser").post(registerUser);
router.route("/loginuser").post(loginUser);
router.route("/getuser/:id").get(getUser);
router.route("/logoutuser/:id").patch(logoutUser);

// Document Routes
// router.route("/newdoc").post(authMiddleware, newDoc);
// router.route("/getdocs/:userId").get(authMiddleware, getDocs);
// router.route("/updatedoc/:id").patch(authMiddleware, updateDoc);
// router.route("/deletedoc/:id").delete(authMiddlewaredeleteDoc);
router.route("/newdoc").post(newDoc);
router.route("/getdocs/:userId").get(getDocs);
router.route("/updatedoc/:id").patch(updateDoc);
router.route("/deletedoc/:id").delete(deleteDoc);
router.route("/getdocsummary/:id").get(getDocSummary);
router.route("/getdoctag/:id").get(getDocsTags);
router.route("/getdocsearch").post(getDocSearch);
router.route("/getdocqa").post(getDocQA);

export default router;
