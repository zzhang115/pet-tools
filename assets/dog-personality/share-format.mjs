const comparisonTraits = [3, 1, 0, 2];

export function cleanName(value) {
  if (typeof value !== 'string') return '';
  const visible = value.replace(/[\x00-\x1f\x7f\u202a-\u202e\u2066-\u2069]/g, '').trim();
  return Array.from(visible).slice(0, 24).join('');
}

function validObservation(item) {
  if (!Array.isArray(item) || item.length !== 2) return false;
  const [count, sum] = item;
  return Number.isInteger(count) && count >= 0 && count <= 3 &&
    (count < 2 ? sum === null : Number.isInteger(sum) && sum >= 0 && sum <= count * 3);
}

export function validateShareSummary(payload) {
  if (!Array.isArray(payload) || payload.length !== 3) return null;
  const [observations, gaps, name] = payload;
  if (!Array.isArray(observations) || observations.length !== 4 || !observations.every(validObservation)) return null;
  if (!Array.isArray(gaps) || gaps.length !== comparisonTraits.length || typeof name !== 'string') return null;
  if (gaps.some((gap, index) => ![-1, 0, 1].includes(gap) || (gap !== 0 && observations[comparisonTraits[index]][0] < 2))) return null;
  return [observations, gaps, cleanName(name)];
}
