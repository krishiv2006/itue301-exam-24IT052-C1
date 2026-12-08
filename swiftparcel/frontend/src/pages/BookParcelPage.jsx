import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { UnauthorizedError } from '../api/http';
import { fetchHubs } from '../api/hubs';
import { bookParcel } from '../api/parcels';
import { useAuth } from '../context/AuthContext';
import { calculateCharge } from '../utils/charge';

export default function BookParcelPage() {
  const { customer, token, logout } = useAuth();
  const navigate = useNavigate();
  const [hubs, setHubs] = useState([]);
  const [originHubId, setOriginHubId] = useState('');
  const [destinationCity, setDestinationCity] = useState('');
  const [weightKg, setWeightKg] = useState('');
  const [serviceType, setServiceType] = useState('standard');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const charge = calculateCharge(weightKg, serviceType);

  useEffect(() => {
    let cancelled = false;

    async function loadHubs() {
      try {
        const items = await fetchHubs(token);
        if (cancelled) return;
        setHubs(items);
        const firstOperational = items.find(
          (hub) => hub.isOperational !== false
        );
        if (firstOperational) {
          setOriginHubId(firstOperational._id || firstOperational.id);
        }
      } catch (err) {
        if (cancelled) return;
        if (err instanceof UnauthorizedError) {
          logout();
          navigate('/', { replace: true });
        }
      }
    }

    loadHubs();
    return () => {
      cancelled = true;
    };
  }, [token, logout, navigate]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setMessage('');
    setSubmitting(true);
    try {
      const parcel = await bookParcel(token, {
        originHubId,
        destinationCity,
        weightKg: Number(weightKg),
        serviceType,
      });
      setMessage(`Parcel booked. Tracking ID: ${parcel.trackingId}`);
    } catch (err) {
      if (err instanceof UnauthorizedError) {
        logout();
        navigate('/', { replace: true });
        return;
      }
      setError(err.message || 'Unable to book parcel.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="page page-narrow">
      <h1>Book a parcel</h1>
      <p className="muted">Booking as {customer?.name || customer?.email || 'customer'}.</p>
      <form className="card form" onSubmit={handleSubmit}>
        {error && <p className="alert alert-error">{error}</p>}
        <label>
          Origin hub
          {hubs.length > 0 ? (
            <select
              value={originHubId}
              onChange={(e) => setOriginHubId(e.target.value)}
              required
            >
              <option value="">Select hub</option>
              {hubs.map((hub) => {
                const id = hub._id || hub.id;
                const closed = hub.isOperational === false;
                return (
                  <option key={id} value={id} disabled={closed}>
                    {hub.name} — {hub.city}
                    {closed ? ' (closed)' : ''}
                  </option>
                );
              })}
            </select>
          ) : (
            <input
              type="text"
              value={originHubId}
              onChange={(e) => setOriginHubId(e.target.value)}
              placeholder="Origin hub id"
              required
            />
          )}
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
        <button type="submit" className="btn btn-primary" disabled={submitting}>
          {submitting ? 'Booking...' : 'Book parcel'}
        </button>
        {message && <p className="alert alert-info">{message}</p>}
      </form>
    </main>
  );
}
