const express = require("express");
const {
  register,
  login,
  adminLogin,
  bootstrapAdmin,
  getMe
} = require("../controllers/authController");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

router.post("/register", register);
router.post("/login", login);
router.post("/admin-login", adminLogin);
router.post("/bootstrap-admin", bootstrapAdmin);
router.get("/me", protect, getMe);

module.exports = router;
