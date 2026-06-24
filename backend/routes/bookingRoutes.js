const express = require("express");
const {
  createOrder,
  verifyPayment,
  getMyBookings,
  getAllBookings,
  getBookingById
} = require("../controllers/bookingController");
const { protect, requireAdmin } = require("../middleware/authMiddleware");

const router = express.Router();

router.post("/create-order", protect, createOrder);
router.post("/verify", protect, verifyPayment);
router.get("/mine", protect, getMyBookings);
router.get("/all", protect, requireAdmin, getAllBookings);
router.get("/:id", protect, getBookingById);

module.exports = router;
