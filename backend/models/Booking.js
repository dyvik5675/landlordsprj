const mongoose = require("mongoose");

const bookingSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    },
    property: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Property",
      required: true,
      index: true
    },
    propertySnapshot: {
      title: String,
      type: String,
      city: String,
      locality: String,
      price: Number,
      tokenAmount: Number
    },
    amount: {
      type: Number,
      required: true,
      min: 1
    },
    currency: {
      type: String,
      default: "INR"
    },
    visitDate: {
      type: Date,
      default: null
    },
    razorpayOrderId: {
      type: String,
      required: true,
      index: true
    },
    razorpayPaymentId: {
      type: String,
      required: true,
      unique: true
    },
    razorpaySignature: {
      type: String,
      required: true
    },
    status: {
      type: String,
      enum: ["success", "failed", "refunded"],
      default: "success",
      index: true
    },
    receiptNo: {
      type: String,
      required: true,
      unique: true
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Booking", bookingSchema);
