module.exports = function (price, pct) {
  if (pct === undefined) return price;
  return Math.round(price - (price * pct) / 100);
};
