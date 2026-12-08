import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import ParcelCard from '../components/ParcelCard';
import { UnauthorizedError } from '../api/http';
import { cancelParcel, fetchMyParcels } from '../api/parcels';
import { useAuth } from '../context/AuthContext';
import { filterParcelsByStatus, PARCEL_STATUSES } from '../utils/filterParcels';

export const LOAD_PARCELS_ERROR = 'Unable to load parcels. Please try again.';

export default function MyParcelsPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();
  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [actionError, setActionError] = useState('');

  useEffect(() => {
    let cancelled = false;

    async function loadParcels() {
      setLoading(true);
      setError('');
      try {
        const items = await fetchMyParcels(token);
        if (!cancelled) setParcels(items);
      } catch (err) {
        if (cancelled) return;
        if (err instanceof UnauthorizedError) {
          logout();
          navigate('/', { replace: true });
          return;
        }
        setError(LOAD_PARCELS_ERROR);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadParcels();
    return () => {
      cancelled = true;
    };
  }, [token, logout, navigate]);

  const visibleParcels = useMemo(
    () => filterParcelsByStatus(parcels, statusFilter),
    [parcels, statusFilter]
  );

  const handleCancel = async (trackingId) => {
    const target = parcels.find((parcel) => parcel.trackingId === trackingId);
    const id = target?.id || trackingId;
    setActionError('');
    try {
      const updated = await cancelParcel(token, id);
      setParcels((current) =>
        current.map((parcel) =>
          parcel.trackingId === trackingId ? { ...parcel, ...updated } : parcel
        )
      );
    } catch (err) {
      if (err instanceof UnauthorizedError) {
        logout();
        navigate('/', { replace: true });
        return;
      }
      setActionError(err.message || 'Unable to cancel parcel.');
    }
  };

  return (
    <main className="page">
      <h1>My parcels</h1>
      <div className="toolbar">
        <label className="filter-label">
          Filter by status
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            {PARCEL_STATUSES.map((status) => (
              <option key={status} value={status}>
                {status === 'all' ? 'All' : status}
              </option>
            ))}
          </select>
        </label>
      </div>
      {loading && <p className="muted">Loading parcels...</p>}
      {error && <p className="alert alert-error">{error}</p>}
      {actionError && <p className="alert alert-error">{actionError}</p>}
      {!loading && !error && visibleParcels.length === 0 && (
        <p className="muted">No parcels to show.</p>
      )}
      <section className="parcel-grid">
        {visibleParcels.map((parcel) => (
          <ParcelCard
            key={parcel.trackingId}
            trackingId={parcel.trackingId}
            destinationCity={parcel.destinationCity}
            weightKg={parcel.weightKg}
            serviceType={parcel.serviceType}
            status={parcel.status}
            charge={parcel.charge}
            onCancel={handleCancel}
          />
        ))}
      </section>
    </main>
  );
}
