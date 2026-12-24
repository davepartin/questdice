// Saves and records, on this phone only.
const K = 'qdsurvivor.slots'; const R = 'qdsurvivor.records'; const get = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } }; const put = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } };
export const SLOTS_MAX = 3;
export const loadSlots = () => { const a = get(K, []); return Array.from({ length: SLOTS_MAX }, (_, i) => a[i] || null); };
export const saveSlot = (i, run) => { const a = loadSlots(); a[i] = run; return put(K, a); };
export const clearSlot = (i) => saveSlot(i, null);
export const loadRecords = () => get(R, []);
export const addRecord = (end) => { const a = loadRecords(); if (!a.some((r) => r.id === end.id)) a.push({ ...end, at: Date.now() }); a.sort((x, y) => y.round - x.round || y.score - x.score); put(R, a.slice(0, 100)); return a.findIndex((r) => r.id === end.id); };
