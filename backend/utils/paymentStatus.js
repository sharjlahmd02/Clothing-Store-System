const getPaymentStatus = (totalAmount, totalPaid) => {
  if (!totalPaid || totalPaid === 0) return "unpaid";

  if (totalPaid >= totalAmount) return "paid";

  return "partial";
};

export default getPaymentStatus;