// The first QuestDice kept itself on the phone with a helper at this address. That game has moved out, so this one tidies up after it: every phone that still has the old helper
// fetches this file, clears the saved copy of the old game and lets go. Survivor needs no helper. Heroes and records are kept somewhere else and are not touched.
const BUILD = '20270104b'; // written by survivor/tools/stamp.mjs
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil((async () => { for (const k of await caches.keys()) if (k.startsWith('qd-')) await caches.delete(k); await self.registration.unregister(); })()));
