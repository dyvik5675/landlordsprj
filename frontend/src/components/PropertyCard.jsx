import { motion } from "framer-motion";
import { Bath, BedDouble, MapPin, MoveRight, Ruler } from "lucide-react";
import { Link } from "react-router-dom";

const fallbackImage =
  "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1400&q=80";

const formatCurrency = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0
  }).format(amount || 0);

const statusClass = {
  Available: "status-available",
  "Token Received": "status-token",
  Closed: "status-closed"
};

const PropertyCard = ({ property }) => {
  const image = property.images?.[0]?.url || fallbackImage;

  return (
    <motion.article
      className="property-card"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      whileHover={{ y: -6 }}
    >
      <div className="property-image-wrap">
        <img src={image} alt={property.images?.[0]?.alt || property.title} className="property-image" />
        <span className={`status-badge ${statusClass[property.status] || ""}`}>{property.status}</span>
        <span className="type-badge">{property.type}</span>
      </div>
      <div className="property-body">
        <div className="property-location">
          <MapPin size={16} />
          {property.location?.locality}, {property.location?.city}
        </div>
        <h3>{property.title}</h3>
        <p>{property.description}</p>
        <div className="property-metrics">
          <span>
            <BedDouble size={16} /> {property.bedrooms}
          </span>
          <span>
            <Bath size={16} /> {property.bathrooms}
          </span>
          <span>
            <Ruler size={16} /> {property.areaSqFt} sq.ft
          </span>
        </div>
        <div className="property-footer">
          <div>
            <small>{property.type === "Rent" ? "Monthly rent" : "Asking value"}</small>
            <strong>{formatCurrency(property.price)}</strong>
          </div>
          <Link className="text-link" to={`/property/${property._id}`}>
            View <MoveRight size={17} />
          </Link>
        </div>
      </div>
    </motion.article>
  );
};

export default PropertyCard;
export { formatCurrency };
