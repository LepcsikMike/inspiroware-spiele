// Sprachen: Deutsch steht im Programm, Englisch und Spanisch kommen aus lang.js.
// tr('Text') uebersetzt genau; t`Text ${x}` uebersetzt mit Platzhaltern {0}, {1}; ein Zusatz wie '§fahrwerk' unterscheidet gleiche Woerter.
import { TEXTE } from './lang.js';

export const LANGS = { de: 'Deutsch', en: 'English', es: 'Español' };
const KEY = 'vuelosol3d-sprache';
function choose() {
  const ok = (l) => (l && LANGS[l] ? l : null); let s = null, r = '';
  try { s = ok(new URLSearchParams(location.search).get('lang')) || ok(localStorage.getItem(KEY)); } catch (e) { /* ohne Speicher */ }
  if (s) return s; try { const u = new URL(document.referrer); if (u.hostname === 'spiele.inspiroware.com') { r = u.pathname.slice(1, 3); return ok(r) || 'en'; } } catch (e) { /* kein Verweis */ }
  return ok((navigator.language || 'en').slice(0, 2).toLowerCase()) || 'en';
}
export const LANG = typeof document === 'undefined' ? 'de' : choose(); if (typeof document !== 'undefined') document.documentElement.lang = LANG;
export function setLang(l) { try { localStorage.setItem(KEY, l); } catch (e) { /* egal */ } const u = new URL(location.href); u.searchParams.delete('lang'); if (u.href === location.href) location.reload(); else location.replace(u.href); }

const D = new Map(), ix = LANG === 'en' ? 1 : 2; if (LANG !== 'de') for (const r of TEXTE) D.set(r[0], r[ix]);
const cut = (s) => { const i = s.indexOf('§'); return i < 0 ? s : s.slice(0, i); }, word = /[A-Za-zÄÖÜäöüß]{2}/; export const missing = new Set();
export function tr(s) {
  if (typeof s !== 'string') return s; if (LANG === 'de') return cut(s); let e = D.get(s); if (e !== undefined) return e;
  if (s.includes('§')) { const k = cut(s); e = D.get(k); return e !== undefined ? e : k; } if (!word.test(s)) return s;
  const a = s.match(/^\s*/)[0], b = s.match(/\s*$/)[0], m = s.trim(); e = D.get(m); if (e !== undefined) return a + e + b;
  if (m.length > 60) { missing.add(m); return s; }
  // zusammengesetzte kurze Angaben: laengste bekannte Wortgruppen ersetzen
  const w = m.split(' '), o = []; let hit = false; for (let i = 0; i < w.length;) { let j = w.length; for (; j > i; j--) { const p = w.slice(i, j).join(' '), q = p.replace(/[,:]+$/, ''), f = D.get(p) ?? (q !== p && D.get(q) !== undefined ? D.get(q) + p.slice(q.length) : undefined); if (f !== undefined) { o.push(f); hit = true; break; } } if (j === i) { o.push(w[i]); j = i + 1; if (/[a-zäöüß]{3}|[A-ZÄÖÜ]{4}/.test(w[i])) missing.add(m); } i = j; }
  return hit ? a + o.join(' ') + b : s;
}
export function t(p, ...v) { if (LANG === 'de') return p.reduce((s, x, i) => s + v[i - 1] + x); const k = p.reduce((s, x, i) => s + `{${i - 1}}` + x), e = D.get(k); if (e === undefined) missing.add(k); return (e ?? k).replace(/\{(\d)\}/g, (_m, i) => v[i]); }
// laengere Uebersetzungen auf Schildern und Anzeigen verkleinern
export const fit = (a, b) => (b.length > a.length ? Math.max(0.55, (a.length + 0.6) / (b.length + 0.6)) : 1);
export function walk(node) { if (LANG === 'de') return node; const w = document.createTreeWalker(node, 4), l = []; while (w.nextNode()) l.push(w.currentNode); for (const n of l) { const s = n.nodeValue; if (word.test(s)) n.nodeValue = tr(s.replace(/\s+/g, ' ')); } return node; }
if (typeof window !== 'undefined') window.__missing = missing;
