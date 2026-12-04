// Usage: node wrap-repro.mjs <bundle.js> [regex] [invert]
// Routes the Skiko imports whose name matches regex (all when omitted) through a JS function.
import { readFileSync, writeFileSync } from "node:fs";

const [file, pattern = "", invert = ""] = process.argv.slice(2);
const from = "'./skiko.mjs': _skiko_mjs__WEBPACK_IMPORTED_MODULE_0__";
// The development bundle holds each module in an eval("...") string, so the pattern goes in single quotes.
if (/['"\\]/.test(pattern)) throw new Error("pattern must not contain quotes or backslashes");
const matches = `((k) => ${invert ? "!" : ""}new RegExp('${pattern}').test(k))`;
const to = `'./skiko.mjs': ((ns) => { const m = ${matches}; const o = {}; let n = 0; for (const [k, f] of Object.entries(ns)) o[k] = typeof f === 'function' && m(k) ? (n++, function (...a) { return f.apply(this, a); }) : f; console.log('[repro] routed ' + n + ' Skiko imports through JS'); return o; })(_skiko_mjs__WEBPACK_IMPORTED_MODULE_0__)`;
const src = readFileSync(file, "utf8");
if (src.split(from).length !== 2) throw new Error("expected exactly one import of ./skiko.mjs");
writeFileSync(file, src.replace(from, () => to));
console.log(`wrapped ${invert ? "all but " : ""}/${pattern}/`);
