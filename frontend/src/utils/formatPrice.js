const priceFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

export const formatPrice = (value) => {
  const price = Number(value ?? 0);
  return price === 0 ? "Free" : priceFormatter.format(price);
};
