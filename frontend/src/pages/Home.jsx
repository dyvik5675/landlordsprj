import { AnimatePresence } from "framer-motion";
import { Search, SlidersHorizontal } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import PropertyCard, { formatCurrency } from "../components/PropertyCard.jsx";
import api from "../services/api.js";

const Home = () => {
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    type: "All",
    location: "",
    maxPrice: 50000000
  });

  const query = useMemo(() => {
    const params = new URLSearchParams();
    if (filters.type !== "All") params.set("type", filters.type);
    if (filters.location.trim()) params.set("location", filters.location.trim());
    params.set("maxPrice", filters.maxPrice);
    return params.toString();
  }, [filters]);

  useEffect(() => {
    let active = true;

    const loadProperties = async () => {
      try {
        const { data } = await api.get(`/properties?${query}`);
        if (active) setProperties(data.properties);
      } catch (error) {
        console.error(error);
      } finally {
        if (active) setLoading(false);
      }
    };

    loadProperties();
    const interval = window.setInterval(loadProperties, 8000);
    return () => {
      active = false;
      window.clearInterval(interval);
    };
  }, [query]);

  return (
    <div className="page">
      <section className="hero">
        <div className="hero-media" />
        <div className="hero-content">
          <span className="section-kicker">Premium Brokerage Platform</span>
          <h1>LuxSpace</h1>
          <p>
            Reserve premium rental and sale properties with verified token payments,
            live availability, and dealer-managed visit scheduling.
          </p>
        </div>
      </section>

      <section className="filter-shell">
        <div className="filter-title">
          <SlidersHorizontal size={19} />
          <span>Refine properties</span>
        </div>
        <div className="segmented">
          {["All", "Rent", "Sale"].map((type) => (
            <button
              className={filters.type === type ? "active" : ""}
              key={type}
              type="button"
              onClick={() => setFilters((current) => ({ ...current, type }))}
            >
              {type}
            </button>
          ))}
        </div>
        <label className="search-field">
          <Search size={18} />
          <input
            value={filters.location}
            onChange={(event) => setFilters((current) => ({ ...current, location: event.target.value }))}
            placeholder="Search city, locality, or address"
          />
        </label>
        <label className="range-field">
          <span>Up to {formatCurrency(filters.maxPrice)}</span>
          <input
            type="range"
            min="25000"
            max="100000000"
            step="25000"
            value={filters.maxPrice}
            onChange={(event) =>
              setFilters((current) => ({ ...current, maxPrice: Number(event.target.value) }))
            }
          />
        </label>
      </section>

      <section className="listing-section">
        <div className="section-heading">
          <div>
            <span className="section-kicker">Live Inventory</span>
            <h2>Dealer-curated properties</h2>
          </div>
          <span className="inventory-count">{properties.length} matched</span>
        </div>

        {loading ? (
          <div className="screen-center compact">
            <div className="loader" />
          </div>
        ) : (
          <div className="property-grid">
            <AnimatePresence>
              {properties.map((property) => (
                <PropertyCard property={property} key={property._id} />
              ))}
            </AnimatePresence>
          </div>
        )}

        {!loading && properties.length === 0 && (
          <div className="empty-state">No properties match the current filters.</div>
        )}
      </section>
    </div>
  );
};

export default Home;
