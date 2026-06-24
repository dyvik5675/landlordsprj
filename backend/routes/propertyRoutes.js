const express = require("express");
const {
  getProperties,
  getPropertyById,
  createProperty,
  updateProperty,
  deleteProperty
} = require("../controllers/propertyController");
const { protect, requireAdmin } = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/", getProperties);
router.get("/:id", getPropertyById);
router.post("/", protect, requireAdmin, createProperty);
router.patch("/:id", protect, requireAdmin, updateProperty);
router.delete("/:id", protect, requireAdmin, deleteProperty);

module.exports = router;
