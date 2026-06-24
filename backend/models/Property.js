const mongoose = require("mongoose");

const imageSchema = new mongoose.Schema(
  {
    url: {
      type: String,
      required: true,
      trim: true
    },
    alt: {
      type: String,
      default: "LuxSpace premium property",
      trim: true
    }
  },
  { _id: false }
);

const propertySchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 140
    },
    type: {
      type: String,
      enum: ["Rent", "Sale"],
      required: true
    },
    status: {
      type: String,
      enum: ["Available", "Token Received", "Closed"],
      default: "Available",
      index: true
    },
    location: {
      city: { type: String, required: true, trim: true, index: true },
      locality: { type: String, required: true, trim: true },
      address: { type: String, required: true, trim: true },
      mapUrl: { type: String, default: "", trim: true }
    },
    price: {
      type: Number,
      required: true,
      min: 1
    },
    tokenAmount: {
      type: Number,
      required: true,
      min: 1
    },
    bedrooms: {
      type: Number,
      required: true,
      min: 0
    },
    bathrooms: {
      type: Number,
      required: true,
      min: 0
    },
    areaSqFt: {
      type: Number,
      required: true,
      min: 1
    },
    description: {
      type: String,
      required: true,
      trim: true,
      maxlength: 2200
    },
    amenities: {
      type: [String],
      default: []
    },
    images: {
      type: [imageSchema],
      default: []
    },
    visitSlots: {
      type: [Date],
      default: []
    },
    featured: {
      type: Boolean,
      default: false
    },
    listedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    lockedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null
    }
  },
  { timestamps: true }
);

propertySchema.index({ title: "text", "location.city": "text", "location.locality": "text" });

module.exports = mongoose.model("Property", propertySchema);
