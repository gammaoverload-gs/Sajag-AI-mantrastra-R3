export function createScorer() {
  const miss = { jaldbaazi: 0, laalach: 0, darr: 0 };
  return {
    // har chhoote hue flag ya galat choice pe call karo
    miss(type) { if (type in miss) miss[type]++; },
    report() {
      const [top, n] = Object.entries(miss).sort((a, b) => b[1] - a[1])[0];
      return { ...miss, kamzori: n ? top : null };
    },
  };
}
