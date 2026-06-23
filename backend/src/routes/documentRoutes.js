import express from "express";
import {
  getDocuments,
  createDocument,
  getDocument,
  updateDocument,
  deleteDocument,
} from "../controllers/documentController.js";
import protect from "../middleware/authMiddleware.js";

const router = express.Router();

router.route("/").get(protect, getDocuments).post(protect, createDocument);
router
  .route("/:id")
  .get(protect, getDocument)
  .put(protect, updateDocument)
  .delete(protect, deleteDocument);

export default router;