module.exports = function (val, digits = 1) {
  return (val || 0).toFixed(digits);
};
