const Property = require("../models/Property");
const { createHttpError } = require("../middleware/authMiddleware");

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const buildPropertyQuery = (queryParams) => {
  const { type, location, status, minPrice, maxPrice, search } = queryParams;
  const query = {};

  if (type && ["Rent", "Sale"].includes(type)) query.type = type;
  if (status && ["Available", "Token Received", "Closed"].includes(status)) query.status = status;

  if (location) {
    const locationPattern = new RegExp(escapeRegex(location), "i");
    query.$or = [
      { "location.city": locationPattern },
      { "location.locality": locationPattern },
      { "location.address": locationPattern }
    ];
  }

  if (search) {
    query.$text = { $search: search };
  }

  const parsedMin = Number(minPrice);
  const parsedMax = Number(maxPrice);
  if (!Number.isNaN(parsedMin) || !Number.isNaN(parsedMax)) {
    query.price = {};
    if (!Number.isNaN(parsedMin)) query.price.$gte = parsedMin;
    if (!Number.isNaN(parsedMax)) query.price.$lte = parsedMax;
  }

  return query;
};

const getProperties = async (req, res, next) => {
  try {
    const query = buildPropertyQuery(req.query);
    const properties = await Property.find(query)
      .populate("listedBy", "name email")
      .sort({ featured: -1, createdAt: -1 });

    res.json({ count: properties.length, properties });
  } catch (error) {
    next(error);
  }
};

const getPropertyById = async (req, res, next) => {
  try {
    const property = await Property.findById(req.params.id).populate("listedBy", "name email phone");
    if (!property) throw createHttpError(404, "Property not found.");
    res.json({ property });
  } catch (error) {
    next(error);
  }
};

const createProperty = async (req, res, next) => {
  try {
    const property = await Property.create({
      ...req.body,
      listedBy: req.user._id
    });

    res.status(201).json({ property });
  } catch (error) {
    next(error);
  }
};

const updateProperty = async (req, res, next) => {
  try {
    const property = await Property.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });

    if (!property) throw createHttpError(404, "Property not found.");
    res.json({ property });
  } catch (error) {
    next(error);
  }
};

const deleteProperty = async (req, res, next) => {
  try {
    const property = await Property.findByIdAndDelete(req.params.id);
    if (!property) throw createHttpError(404, "Property not found.");
    res.json({ message: "Property deleted successfully." });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getProperties,
  getPropertyById,
  createProperty,
  updateProperty,
  deleteProperty
};
