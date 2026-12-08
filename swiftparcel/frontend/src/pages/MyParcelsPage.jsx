import { useState } from 'react';
import ParcelCard from '../components/ParcelCard';

const SAMPLE_PARCELS = [
  {
    trackingId: 'SP1001',
    destinationCity: 'Pune',
    weightKg: 2.5,
    serviceType: 'standard',
    status: 'booked',
    charge: 100,
  },
  {
    trackingId: 'SP1002',
    destinationCity: 'Delhi',
    weightKg: 4,
    serviceType: 'express',
    status: 'in-transit',
    charge: 195,
  },
  {
    trackingId: 'SP1003',
    destinationCity: 'Ahmedabad',
    weightKg: 1.2,
    serviceType: 'standard',
    status: 'delivered',
    charge: 74,
  },
];

export default function MyParcelsPage() {
  const [parcels, setParcels] = useState(SAMPLE_PARCELS);

  const handleCancel = (trackingId) => {
    setParcels((current) =>
      current.map((parcel) =>
        parcel.trackingId === trackingId
          ? { ...parcel, status: 'cancelled' }
          : parcel
      )
    );
  };

  return (
    <main className="page">
      <h1>My parcels</h1>
      <p className="muted">Sample data for Task 1. Live API data is added in Task 2.</p>
      <section className="parcel-grid">
        {parcels.map((parcel) => (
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
