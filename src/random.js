let rngState = 0x6d2b79f5;
let useMathRandom = true;

const toUint32 = (value) => (value >>> 0);

const hashString = (value) => {
  const text = String(value ?? "").trim();
  if (!text) return 0x6d2b79f5;

  const isIpv4 = /^\d{1,3}(?:\.\d{1,3}){3}$/.test(text);
  if (isIpv4) {
    const octets = text.split(".").map((part) => Number(part));
    if (octets.every((octet) => Number.isInteger(octet) && octet >= 0 && octet <= 255)) {
      return ((octets[0] << 24) ^ (octets[1] << 16) ^ (octets[2] << 8) ^ octets[3]) >>> 0;
    }
  }

  let hash = 0x811c9dc5;
  for (let i = 0; i < text.length; i += 1) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return toUint32(hash);
};

const nextValue = () => {
  if (useMathRandom) {
    return Math.random();
  }

  rngState = toUint32(rngState + 0x6d2b79f5);
  let t = Math.imul(rngState ^ (rngState >>> 15), 1 | rngState);
  t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

export const setSeed = (seed) => {
  const normalized = hashString(seed);
  rngState = normalized;
  useMathRandom = false;
};

export const rand = (odds = 50) => nextValue() * 100 < odds;

export const randRange = (min, max) => {
  const low = Math.min(min, max);
  const high = Math.max(min, max);
  return low + Math.floor(nextValue() * (high - low + 1));
};

export const sample = (values) => {
  if (!Array.isArray(values) || values.length === 0) {
    return undefined;
  }
  return values[Math.floor(nextValue() * values.length)];
};

export const takeRandom = (count, values) => {
  if (!Array.isArray(values) || values.length === 0) {
    return [];
  }
  const amount = Math.max(0, Math.min(count, values.length));
  const shuffled = [...values].sort(() => nextValue() - 0.5);
  return shuffled.slice(0, amount);
};

export default {
  rand,
  randRange,
  sample,
  setSeed,
  takeRandom,
};
