export function calculateCharge(weightKg, serviceType) {
  const weight = Number(weightKg);
  const base = 50 + 20 * weight;
  const total = serviceType === 'express' ? base * 1.5 : base;
  return Math.round(total);
}
