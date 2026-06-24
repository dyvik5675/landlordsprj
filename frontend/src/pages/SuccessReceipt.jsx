import { motion } from "framer-motion";
import { Download, Printer, ShieldCheck } from "lucide-react";
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { formatCurrency } from "../components/PropertyCard.jsx";
import api from "../services/api.js";

const formatDate = (date) =>
  date
    ? new Intl.DateTimeFormat("en-IN", {
        dateStyle: "medium",
        timeStyle: "short"
      }).format(new Date(date))
    : "To be scheduled";

const SuccessReceipt = () => {
  const { bookingId } = useParams();
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get(`/bookings/${bookingId}`)
      .then(({ data }) => setBooking(data.booking))
      .finally(() => setLoading(false));
  }, [bookingId]);

  if (loading) {
    return (
      <section className="screen-center">
        <div className="loader" />
      </section>
    );
  }

  if (!booking) {
    return <section className="empty-state page">Receipt not found.</section>;
  }

  return (
    <div className="page receipt-page">
      <motion.section className="receipt-card" initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }}>
        <div className="receipt-top">
          <div>
            <span className="section-kicker">Verified Receipt</span>
            <h1>LuxSpace Token Booking</h1>
          </div>
          <div className="verified-pill">
            <ShieldCheck size={18} />
            Signature verified
          </div>
        </div>

        <div className="receipt-number">{booking.receiptNo}</div>

        <div className="receipt-grid">
          <div>
            <span>Client</span>
            <strong>{booking.user?.name}</strong>
            <small>{booking.user?.email}</small>
          </div>
          <div>
            <span>Property</span>
            <strong>{booking.propertySnapshot?.title}</strong>
            <small>
              {booking.propertySnapshot?.locality}, {booking.propertySnapshot?.city}
            </small>
          </div>
          <div>
            <span>Visit</span>
            <strong>{formatDate(booking.visitDate)}</strong>
            <small>Dealer will confirm the final slot.</small>
          </div>
          <div>
            <span>Token Paid</span>
            <strong>{formatCurrency(booking.amount)}</strong>
            <small>Razorpay Payment ID: {booking.razorpayPaymentId}</small>
          </div>
        </div>

        <div className="receipt-summary">
          <span>{booking.propertySnapshot?.type === "Rent" ? "Base Rent" : "Property Value"}</span>
          <strong>{formatCurrency(booking.propertySnapshot?.price)}</strong>
        </div>

        <div className="receipt-actions">
          <button className="primary-button" type="button" onClick={() => window.print()}>
            <Printer size={17} /> Print receipt
          </button>
          <button className="ghost-button" type="button" onClick={() => window.print()}>
            <Download size={17} /> Export PDF
          </button>
        </div>
      </motion.section>
    </div>
  );
};

export default SuccessReceipt;
