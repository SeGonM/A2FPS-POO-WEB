function isInteger(value) {
  return Number.isInteger(Number(value));
}

function isPositiveInteger(value) {
  return isInteger(value) && Number(value) > 0;
}

function isNonEmptyArray(value) {
  return Array.isArray(value) && value.length > 0;
}

module.exports = { isInteger, isPositiveInteger, isNonEmptyArray };
