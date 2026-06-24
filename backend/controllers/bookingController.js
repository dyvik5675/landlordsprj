const crypto = require("crypto");
const Razorpay = require("razorpay");
const Booking = require("../models/Booking");
const Property = require("../models/Property");
const { createHttpError } = require("../middleware/authMiddleware");

const getRazorpayClient = () => {
  if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) {
    throw new Error("Razorpay credentials are missing from environment configuration.");
  }

  return new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET
  });
};

const toPaise = (amount) => Math.round(Number(amount) * 100);

const verifyRazorpaySignature = ({ orderId, paymentId, signature }) => {
  const expectedSignature = crypto
    .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
    .update(`${orderId}|${paymentId}`)
    .digest("hex");

  const expected = Buffer.from(expectedSignature, "hex");
  const received = Buffer.from(signature || "", "hex");

  return expected.length === received.length && crypto.timingSafeEqual(expected, received);
};

const createOrder = async (req, res, next) => {
  try {
    const { propertyId, visitDate } = req.body;
    const property = await Property.findById(propertyId);

    if (!property) throw createHttpError(404, "Property not found.");
    if (property.status !== "Available") {
      throw createHttpError(409, "This property is no longer available for token booking.");
    }

    const amount = toPaise(property.tokenAmount);
    const receipt = `lux_${Date.now()}_${property._id.toString().slice(-6)}`;
    const razorpay = getRazorpayClient();

    const order = await razorpay.orders.create({
      amount,
      currency: "INR",
      receipt,
      notes: {
        propertyId: property._id.toString(),
        userId: req.user._id.toString(),
        visitDate: visitDate || ""
      }
    });

    res.status(201).json({
      order,
      property: {
        id: property._id,
        title: property.title,
        tokenAmount: property.tokenAmount,
        type: property.type
      },
      keyId: process.env.RAZORPAY_KEY_ID
    });
  } catch (error) {
    next(error);
  }
};

const verifyPayment = async (req, res, next) => {
  try {
    const {
      propertyId,
      visitDate,
      razorpay_order_id: razorpayOrderId,
      razorpay_payment_id: razorpayPaymentId,
      razorpay_signature: razorpaySignature
    } = req.body;

    if (!razorpayOrderId || !razorpayPaymentId || !razorpaySignature) {
      throw createHttpError(400, "Razorpay payment credentials are required.");
    }

    const isAuthentic = verifyRazorpaySignature({
      orderId: razorpayOrderId,
      paymentId: razorpayPaymentId,
      signature: razorpaySignature
    });

    if (!isAuthentic) {
      throw createHttpError(400, "Payment signature verification failed.");
    }

    const property = await Property.findOneAndUpdate(
      { _id: propertyId, status: "Available" },
      { status: "Token Received", lockedBy: req.user._id },
      { new: true }
    );

    if (!property) {
      throw createHttpError(409, "Payment verified, but the property has already been locked. Contact support.");
    }

    const booking = await Booking.create({
      user: req.user._id,
      property: property._id,
      propertySnapshot: {
        title: property.title,
        type: property.type,
        city: property.location.city,
        locality: property.location.locality,
        price: property.price,
        tokenAmount: property.tokenAmount
      },
      amount: property.tokenAmount,
      visitDate: visitDate ? new Date(visitDate) : null,
      razorpayOrderId,
      razorpayPaymentId,
      razorpaySignature,
      receiptNo: `LUX-${new Date().getFullYear()}-${crypto.randomInt(100000, 999999)}`
    });

    res.json({
      message: "Payment verified and property token locked.",
      bookingId: booking._id,
      receiptNo: booking.receiptNo,
      property
    });
  } catch (error) {
    next(error);
  }
};

const getMyBookings = async (req, res, next) => {
  try {
    const bookings = await Booking.find({ user: req.user._id })
      .populate("property")
      .sort({ createdAt: -1 });
    res.json({ bookings });
  } catch (error) {
    next(error);
  }
};

const getAllBookings = async (_req, res, next) => {
  try {
    const bookings = await Booking.find()
      .populate("user", "name email phone")
      .populate("property")
      .sort({ createdAt: -1 });
    res.json({ bookings });
  } catch (error) {
    next(error);
  }
};

const getBookingById = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate("user", "name email phone")
      .populate("property");

    if (!booking) throw createHttpError(404, "Booking not found.");
    const ownsBooking = booking.user._id.toString() === req.user._id.toString();
    if (!ownsBooking && req.user.role !== "admin") {
      throw createHttpError(403, "You do not have access to this receipt.");
    }

    res.json({ booking });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createOrder,
  verifyPayment,
  getMyBookings,
  getAllBookings,
  getBookingById
};
