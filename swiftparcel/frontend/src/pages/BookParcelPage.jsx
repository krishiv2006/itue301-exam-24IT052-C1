import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { calculateCharge } from '../utils/charge';

export default function BookParcelPage() {
  const { customer } = useAuth();
  const [originHub, setOriginHub] = useState('');
  const [destinationCity, setDestinationCity] = useState('');
  const [weightKg, setWeightKg] = useState('');
  const [serviceType, setServiceType] = useState('standard');
  const [message, setMessage] = useState('');

  const charge = calculateCharge(weightKg, serviceType);

  const handleSubmit = (event) => {
    event.preventDefault();
    setMessage(
      `Draft booking for ${customer?.name || 'customer'}: ${destinationCity} at ₹${charge}. API booking is added in Task 2.`
    );
  };

  return (
    <main className="page page-narrow">
      <h1>Book a parcel</h1>
      <form className="card form" onSubmit={handleSubmit}>
        <label>
          Origin hub
          <input
            type="text"
            value={originHub}
            onChange={(e) => setOriginHub(e.target.value)}
            placeholder="Mumbai Hub"
            required
          />
        </label>
        <label>
          Destination city
          <input
            type="text"
            value={destinationCity}
            onChange={(e) => setDestinationCity(e.target.value)}
            placeholder="Pune"
            required
          />
        </label>
        <label>
          Weight (kg)
          <input
            type="number"
            min="0.1"
            max="30"
            step="0.1"
            value={weightKg}
            onChange={(e) => setWeightKg(e.target.value)}
            required
          />
        </label>
        <label>
          Service type
          <select
            value={serviceType}
            onChange={(e) => setServiceType(e.target.value)}
          >
            <option value="standard">Standard</option>
            <option value="express">Express</option>
          </select>
        </label>
        <p className="charge-preview">
          Live charge: <strong>₹{charge}</strong>
        </p>
        <button type="submit" className="btn btn-primary">
          Book parcel
        </button>
        {message && <p className="alert alert-info">{message}</p>}
      </form>
    </main>
  );
}
