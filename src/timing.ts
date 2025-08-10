export const timeFn = async (fn: () => Promise<void>) => {
  let t0 = performance.now();
  await fn();
  return Math.round(performance.now() - t0);
};
