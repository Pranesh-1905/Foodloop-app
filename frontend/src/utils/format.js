export const formatPrice = (value) => {
  const amount = Number(value || 0);
  return `₹${amount.toFixed(amount % 1 === 0 ? 0 : 2)}`;
};

export const getDiscountPercentage = (originalPrice, discountedPrice) => {
  const original = Number(originalPrice || 0);
  const discounted = Number(discountedPrice || 0);

  if (!original || discounted >= original) {
    return 0;
  }

  return Math.round(((original - discounted) / original) * 100);
};

export const formatDateTime = (value) => {
  if (!value) {
    return "Not set";
  }

  return new Date(value).toLocaleString([], {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
};

export const formatTimeRange = (start, end) => {
  if (!start || !end) {
    return "Pickup time not set";
  }

  const startTime = new Date(start).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
  const endTime = new Date(end).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });

  return `${startTime} - ${endTime}`;
};
