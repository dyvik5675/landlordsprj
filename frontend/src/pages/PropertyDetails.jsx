import { motion } from "framer-motion";
import { CalendarDays, MapPin, ShieldCheck } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import CostCalculator from "../components/CostCalculator.jsx";
import { formatCurrency } from "../components/PropertyCard.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import api from "../services/api.js";

const fallbackImage =
  "https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=1600&q=80";

const loadRazorpayScript = () =>
  new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }

    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });

const PropertyDetails = () => {
  const { id } = useParams();
  const [property, setProperty] = useState(null);
  const [loading, setLoading] = useState(true);
  const [visitDate, setVisitDate] = useState("");
  const [error, setError] = useState("");
  const [paying, setPaying] = useState(false);
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;
    const fetchProperty = async () => {
      try {
        const { data } = await api.get(`/properties/${id}`);
        if (active) setProperty(data.property);
      } catch (loadError) {
        console.error(loadError);
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchProperty();
    const interval = window.setInterval(fetchProperty, 7000);
    return () => {
      active = false;
      window.clearInterval(interval);
    };
  }, [id]);

  const heroImage = useMemo(() => property?.images?.[0]?.url || fallbackImage, [property]);

  const handlePayment = async () => {
    setError("");

    if (!isAuthenticated) {
      navigate("/auth", { state: { from: `/property/${id}` } });
      return;
    }

    if (!visitDate) {
      setError("Choose a visit date before paying the advance token.");
      return;
    }

    setPaying(true);

    try {
      const sdkReady = await loadRazorpayScript();
      if (!sdkReady) throw new Error("Razorpay checkout could not be loaded.");

      const { data } = await api.post("/bookings/create-order", { propertyId: id, visitDate });
      const options = {
        key: data.keyId || import.meta.env.VITE_RAZORPAY_KEY_ID,
        amount: data.order.amount,
        currency: data.order.currency,
        name: "LuxSpace",
        description: `Advance token for ${data.property.title}`,
        order_id: data.order.id,
        prefill: {
          name: user.name,
          email: user.email,
          contact: user.phone
        },
        theme: {
          color: "#4F46E5"
        },
        handler: async (response) => {
          const verification = await api.post("/bookings/verify", {
            propertyId: id,
            visitDate,
            ...response
          });
          navigate(`/receipt/${verification.data.bookingId}`);
        },
        modal: {
          ondismiss: () => setPaying(false)
        }
      };

      const razorpay = new window.Razorpay(options);
      razorpay.on("payment.failed", (response) => {
        setError(response.error?.description || "Payment failed. Please try again.");
        setPaying(false);
      });
      razorpay.open();
    } catch (paymentError) {
      setError(paymentError.response?.data?.message || paymentError.message || "Unable to start payment.");
      setPaying(false);
    }
  };

  if (loading) {
    return (
      <section className="screen-center">
        <div className="loader" />
      </section>
    );
  }

  if (!property) {
    return <section className="empty-state page">Property not found.</section>;
  }

  return (
    <div className="page detail-page">
      <section className="detail-hero">
        <img src={heroImage} alt={property.title} />
        <div className="detail-hero-overlay">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <span className="section-kicker">{property.type} Opportunity</span>
            <h1>{property.title}</h1>
            <p>
              <MapPin size={18} /> {property.location.locality}, {property.location.city}
            </p>
          </motion.div>
          <span className={`status-badge detail-status status-${property.status.toLowerCase().replace(/\s/g, "-")}`}>
            {property.status}
          </span>
        </div>
      </section>

      <section className="detail-grid">
        <div className="detail-copy">
          <div className="price-ribbon">
            <span>{property.type === "Rent" ? "Monthly rent" : "Property value"}</span>
            <strong>{formatCurrency(property.price)}</strong>
          </div>
          <p>{property.description}</p>
          <div className="amenity-list">
            {property.amenities?.map((amenity) => (
              <span key={amenity}>{amenity}</span>
            ))}
          </div>
          <div className="metric-band">
            <span>{property.bedrooms} Bedrooms</span>
            <span>{property.bathrooms} Bathrooms</span>
            <span>{property.areaSqFt} sq.ft</span>
          </div>
        </div>

        <aside className="booking-panel">
          <CostCalculator property={property} />
          <label className="visit-picker">
            <CalendarDays size={18} />
            <span>Preferred visit date</span>
            <input type="datetime-local" value={visitDate} onChange={(event) => setVisitDate(event.target.value)} />
          </label>
          <div className="secure-note">
            <ShieldCheck size={18} />
            Razorpay signature verified with HMAC-SHA256 before a token is recorded.
          </div>
          {error && <div className="form-error">{error}</div>}
          <button
            className="primary-button"
            type="button"
            disabled={paying || property.status !== "Available"}
            onClick={handlePayment}
          >
            {property.status === "Available" ? `Pay Advance Token ${formatCurrency(property.tokenAmount)}` : "Locked"}
          </button>
        </aside>
      </section>
    </div>
  );
};

export default PropertyDetails;
