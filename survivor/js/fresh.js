// Everyone on the newest game (Dave: "Yes, make it update itself"). A page left open on a phone keeps running the game it was opened with: one friend was still playing one that was three days old.
// Whenever there is no battle on the screen it asks the server which game is the newest, and if this is an older one the page loads itself again. Saves are kept by the phone and are not touched.
//   look()         ask the server.  -> is there a newer game, all there and ready to load?
//   reload(then)   load it. then: what the player was about to do, {start: [slot, who]} or {resume: slot}, done as soon as the new page is up.  -> false: not now
//   takeUp()       what the player was about to do before the page loaded itself again, once
const BUILD = new URL(import.meta.url).searchParams.get('v'); const NEWEST = new URL('../../version.json', import.meta.url).href; const TRIED = 'qds.fresh'; const NEXT = 'qds.then'; const AGAIN = 10 * 60e3;
let ready = null; let asking = null;
export const isReady = () => !!ready;
export function look() {
  if (!BUILD || ready) return Promise.resolve(!!ready);
  return asking ||= (async () => {
    try {
      const r = await fetch(NEWEST, { cache: 'no-store' }); const { build } = r.ok ? await r.json() : {}; if (typeof build !== 'string' || !build || build === BUILD) return false;
      const page = await fetch(location.href.split('#')[0], { cache: 'reload' }); if (page.ok && (await page.text()).includes(`?v=${build}`)) ready = build; // the page itself has to be the new one too, or it would load the old game again
    } catch { /* no signal: play on with this one */ }
    return !!ready;
  })().finally(() => { asking = null; });
}
export function reload(then = null) {
  if (!ready) return false;
  try { const was = JSON.parse(sessionStorage.getItem(TRIED) || 'null'); if (was?.build === ready && Date.now() - was.at < AGAIN) return false; // it did not take: never go round and round
    sessionStorage.setItem(TRIED, JSON.stringify({ build: ready, at: Date.now() })); if (then) sessionStorage.setItem(NEXT, JSON.stringify(then)); else sessionStorage.removeItem(NEXT); } catch { return false; }
  location.reload(); return true;
}
export function takeUp() { try { const t = JSON.parse(sessionStorage.getItem(NEXT) || 'null'); sessionStorage.removeItem(NEXT); return t; } catch { return null; } }
