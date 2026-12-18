// Simple, explainable rule (demo only, not medical advice).
const PAIN_THRESHOLD = 7;
const TEMP_THRESHOLD = 38; // degrees Celsius

module.exports = function needsAttention({ painLevel, temperature }) {
  return painLevel >= PAIN_THRESHOLD || temperature >= TEMP_THRESHOLD;
};
