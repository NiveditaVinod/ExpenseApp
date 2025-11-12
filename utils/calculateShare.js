export const calculateShare = (items) => {
  const totals = {};

  items.forEach((item) => {
    const share = item.price / item.people.length;
    item.people.forEach((person) => {
      totals[person] = (totals[person] || 0) + share;
    });
  });

  return totals;
};
