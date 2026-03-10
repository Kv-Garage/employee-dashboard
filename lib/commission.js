export function calculateCommission(weeklyRevenue) {
  if (weeklyRevenue < 250) return 0;
  if (weeklyRevenue >= 10000) return weeklyRevenue * 0.22;
  if (weeklyRevenue >= 5000) return weeklyRevenue * 0.18;
  if (weeklyRevenue >= 2500) return weeklyRevenue * 0.15;
  if (weeklyRevenue >= 1000) return weeklyRevenue * 0.125;
  if (weeklyRevenue >= 250) return weeklyRevenue * 0.10;
  return 0;
}
