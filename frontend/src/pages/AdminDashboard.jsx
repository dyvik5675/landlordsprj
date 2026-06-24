import { motion } from "framer-motion";
import { Plus, RefreshCw, Save, Trash2 } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { formatCurrency } from "../components/PropertyCard.jsx";
import api from "../services/api.js";

const emptyProperty = {
  title: "",
  type: "Rent",
  status: "Available",
  location: { city: "", locality: "", address: "", mapUrl: "" },
  price: "",
  tokenAmount: "",
  bedrooms: 3,
  bathrooms: 2,
  areaSqFt: "",
  description: "",
  amenities: "",
  images: "",
  featured: false
};

const normalizePropertyPayload = (form) => ({
  ...form,
  price: Number(form.price),
  tokenAmount: Number(form.tokenAmount),
  bedrooms: Number(form.bedrooms),
  bathrooms: Number(form.bathrooms),
  areaSqFt: Number(form.areaSqFt),
  amenities: form.amenities
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean),
  images: form.images
    .split("\n")
    .map((url) => url.trim())
    .filter(Boolean)
    .map((url) => ({ url, alt: form.title }))
});

const toFormState = (property) => ({
  ...emptyProperty,
  ...property,
  location: { ...emptyProperty.location, ...property.location },
  amenities: property.amenities?.join(", ") || "",
  images: property.images?.map((image) => image.url).join("\n") || ""
});

const AdminDashboard = () => {
  const [properties, setProperties] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [form, setForm] = useState(emptyProperty);
  const [editingId, setEditingId] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  const loadDashboard = async () => {
    const [propertyResponse, bookingResponse] = await Promise.all([
      api.get("/properties"),
      api.get("/bookings/all")
    ]);
    setProperties(propertyResponse.data.properties);
    setBookings(bookingResponse.data.bookings);
  };

  useEffect(() => {
    loadDashboard().catch((error) => setMessage(error.response?.data?.message || "Unable to load dashboard."));
  }, []);

  const analytics = useMemo(() => {
    const available = properties.filter((property) => property.status === "Available").length;
    const tokened = properties.filter((property) => property.status === "Token Received").length;
    const revenue = bookings.reduce((sum, booking) => sum + booking.amount, 0);
    return { available, tokened, revenue };
  }, [properties, bookings]);

  const handleField = (event) => {
    const { name, value, type, checked } = event.target;
    setForm((current) => ({ ...current, [name]: type === "checkbox" ? checked : value }));
  };

  const handleLocation = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({
      ...current,
      location: { ...current.location, [name]: value }
    }));
  };

  const resetForm = () => {
    setForm(emptyProperty);
    setEditingId("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setBusy(true);
    setMessage("");

    try {
      const payload = normalizePropertyPayload(form);
      if (editingId) {
        await api.patch(`/properties/${editingId}`, payload);
        setMessage("Property updated.");
      } else {
        await api.post("/properties", payload);
        setMessage("Property listed.");
      }
      resetForm();
      await loadDashboard();
    } catch (error) {
      setMessage(error.response?.data?.message || "Unable to save property.");
    } finally {
      setBusy(false);
    }
  };

  const handleEdit = (property) => {
    setEditingId(property._id);
    setForm(toFormState(property));
  };

  const handleDelete = async (propertyId) => {
    if (!window.confirm("Delete this property from LuxSpace?")) return;
    await api.delete(`/properties/${propertyId}`);
    await loadDashboard();
  };

  return (
    <div className="page admin-page">
      <section className="admin-header">
        <div>
          <span className="section-kicker">Dealer Command Center</span>
          <h1>Admin Dashboard</h1>
        </div>
        <button className="ghost-button" type="button" onClick={() => loadDashboard()}>
          <RefreshCw size={17} /> Refresh
        </button>
      </section>

      <section className="analytics-grid">
        <div>
          <span>Available</span>
          <strong>{analytics.available}</strong>
        </div>
        <div>
          <span>Token Received</span>
          <strong>{analytics.tokened}</strong>
        </div>
        <div>
          <span>Token Ledger</span>
          <strong>{formatCurrency(analytics.revenue)}</strong>
        </div>
      </section>

      <section className="admin-grid">
        <motion.form className="admin-form" onSubmit={handleSubmit} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <div className="form-title">
            <Plus size={18} />
            <h2>{editingId ? "Edit property" : "List property"}</h2>
          </div>

          <label>
            Title
            <input name="title" value={form.title} onChange={handleField} required />
          </label>

          <div className="form-row">
            <label>
              Type
              <select name="type" value={form.type} onChange={handleField}>
                <option>Rent</option>
                <option>Sale</option>
              </select>
            </label>
            <label>
              Status
              <select name="status" value={form.status} onChange={handleField}>
                <option>Available</option>
                <option>Token Received</option>
                <option>Closed</option>
              </select>
            </label>
          </div>

          <div className="form-row">
            <label>
              City
              <input name="city" value={form.location.city} onChange={handleLocation} required />
            </label>
            <label>
              Locality
              <input name="locality" value={form.location.locality} onChange={handleLocation} required />
            </label>
          </div>

          <label>
            Address
            <input name="address" value={form.location.address} onChange={handleLocation} required />
          </label>

          <div className="form-row">
            <label>
              Price
              <input name="price" type="number" value={form.price} onChange={handleField} required min="1" />
            </label>
            <label>
              Token amount
              <input
                name="tokenAmount"
                type="number"
                value={form.tokenAmount}
                onChange={handleField}
                required
                min="1"
              />
            </label>
          </div>

          <div className="form-row thirds">
            <label>
              Beds
              <input name="bedrooms" type="number" value={form.bedrooms} onChange={handleField} min="0" />
            </label>
            <label>
              Baths
              <input name="bathrooms" type="number" value={form.bathrooms} onChange={handleField} min="0" />
            </label>
            <label>
              Area
              <input name="areaSqFt" type="number" value={form.areaSqFt} onChange={handleField} min="1" />
            </label>
          </div>

          <label>
            Description
            <textarea name="description" value={form.description} onChange={handleField} required rows="4" />
          </label>
          <label>
            Amenities
            <input name="amenities" value={form.amenities} onChange={handleField} placeholder="Pool, Valet, Gym" />
          </label>
          <label>
            Image URLs
            <textarea name="images" value={form.images} onChange={handleField} rows="3" />
          </label>
          <label className="toggle-row">
            <input name="featured" type="checkbox" checked={form.featured} onChange={handleField} />
            Featured property
          </label>

          {message && <div className="form-note">{message}</div>}

          <div className="button-row">
            <button className="primary-button" type="submit" disabled={busy}>
              <Save size={17} /> {busy ? "Saving..." : "Save property"}
            </button>
            {editingId && (
              <button className="ghost-button" type="button" onClick={resetForm}>
                Cancel
              </button>
            )}
          </div>
        </motion.form>

        <div className="admin-tables">
          <section className="table-panel">
            <h2>Inventory</h2>
            <div className="table-scroll">
              <table>
                <thead>
                  <tr>
                    <th>Property</th>
                    <th>Type</th>
                    <th>Status</th>
                    <th>Price</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {properties.map((property) => (
                    <tr key={property._id}>
                      <td>{property.title}</td>
                      <td>{property.type}</td>
                      <td>{property.status}</td>
                      <td>{formatCurrency(property.price)}</td>
                      <td className="table-actions">
                        <button type="button" onClick={() => handleEdit(property)}>
                          Edit
                        </button>
                        <button type="button" onClick={() => handleDelete(property._id)}>
                          <Trash2 size={15} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="table-panel">
            <h2>Booking ledger</h2>
            <div className="table-scroll">
              <table>
                <thead>
                  <tr>
                    <th>Receipt</th>
                    <th>Client</th>
                    <th>Property</th>
                    <th>Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {bookings.map((booking) => (
                    <tr key={booking._id}>
                      <td>{booking.receiptNo}</td>
                      <td>{booking.user?.name}</td>
                      <td>{booking.propertySnapshot?.title}</td>
                      <td>{formatCurrency(booking.amount)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      </section>
    </div>
  );
};

export default AdminDashboard;
