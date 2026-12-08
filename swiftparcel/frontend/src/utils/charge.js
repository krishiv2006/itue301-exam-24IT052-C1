export function calculateCharge(weightKg, serviceType) {
  const weight = Number(weightKg);
  if (!weight || weight <= 0) return 0;
  const base = 50 + 20 * weight;
  const total = serviceType === 'express' ? base * 1.5 : base;
  return Math.round(total);
}
