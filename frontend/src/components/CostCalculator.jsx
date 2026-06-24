import { useMemo } from "react";
import { formatCurrency } from "./PropertyCard.jsx";

const CostCalculator = ({ property }) => {
  const rows = useMemo(() => {
    if (!property) return [];

    if (property.type === "Rent") {
      const securityDeposit = property.price * 2;
      const commission = property.price * 0.1;
      return [
        { label: "Base Rent", value: property.price },
        { label: "Refundable Security Deposit", value: securityDeposit },
        { label: "Dealer Commission (10%)", value: commission },
        { label: "Token Advance Amount", value: property.tokenAmount, accent: true }
      ];
    }

    const registrationFees = property.price * 0.07;
    const brokerage = property.price * 0.02;
    return [
      { label: "Property Value", value: property.price },
      { label: "Registration Fees Estimate", value: registrationFees },
      { label: "Dealer Brokerage", value: brokerage },
      { label: "Booking Deposit", value: property.tokenAmount, accent: true }
    ];
  }, [property]);

  const total = rows.reduce((sum, row) => sum + row.value, 0);

  return (
    <section className="calculator-panel">
      <div className="section-kicker">Financial Breakdown</div>
      <h2>{property?.type === "Rent" ? "Move-in estimate" : "Acquisition estimate"}</h2>
      <div className="calc-rows">
        {rows.map((row) => (
          <div className={`calc-row ${row.accent ? "calc-row-accent" : ""}`} key={row.label}>
            <span>{row.label}</span>
            <strong>{formatCurrency(row.value)}</strong>
          </div>
        ))}
      </div>
      <div className="calc-total">
        <span>Estimated commitment</span>
        <strong>{formatCurrency(total)}</strong>
      </div>
    </section>
  );
};

export default CostCalculator;
