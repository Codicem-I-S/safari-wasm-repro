# Safari 27.2: Kotlin/Wasm development build draws no text unless a Skiko import goes through JS

Reported as [WebKit bug 334387](https://bugs.webkit.org/show_bug.cgi?id=334387).

A Compose Multiplatform 1.13 app, compiled with Kotlin/Wasm, links two WebAssembly modules: the app's own module
(WasmGC) and Skiko, an Emscripten build of Skia. The app module imports Skiko's exports directly, so the calls go
from Wasm to Wasm without JavaScript in between.

In Safari 27.2, the development build of the app below draws its background but not its text. It throws nothing,
the WebGL2 context is fine, and Compose draws. When any of several sets of Skiko imports, even a single one such as
`malloc` or `free`, is routed through a JavaScript function that only forwards the call, the text appears. The
optimized production build draws correctly. Chrome and Playwright's WebKit 26 draw every variant correctly.

A larger app on the same versions fails in Safari 27.2 in its production build too, with values that look like
garbage rather than text that goes missing:

- `RuntimeException: Can't wrap nullptr` in the first frame, which Skiko throws when a Skia function returns a null
  pointer.
- `Size(64 x 1464583936) is out of range. Each dimension must be between 0 and 16777215.` on another screen.

Routing every Skiko import of that app's development build through JavaScript makes it draw correctly. Chrome draws
both of its builds correctly.

## Run it

Open the pages below, or serve them yourself and open the same paths on http://127.0.0.1:8090/:

```
cd docs
python3 -m http.server 8090
```

Each page shows a light blue background with "Hello from Compose Multiplatform 1.13 on Wasm" in the middle, and a
yellow log at the bottom: the user agent, Kotlin's `main`, Compose's draw, frame count and WebGL state, and how many
Skiko imports the page routes through JavaScript.

| Page | Skiko imports routed through JS | Safari 27.2 | Chrome, WebKit 26 |
|---|---|---|---|
| https://codicem-i-s.github.io/safari-wasm-repro/development/ | none | **background only, no text** | text |
| https://codicem-i-s.github.io/safari-wasm-repro/development/all-routed.html | all 974 | text | text |
| https://codicem-i-s.github.io/safari-wasm-repro/development/free-routed.html | `free` only | text | text |
| https://codicem-i-s.github.io/safari-wasm-repro/development/font-routed.html | 195 font and shaping functions | **background only, no text** | text |
| https://codicem-i-s.github.io/safari-wasm-repro/production/ | none (optimized build) | text | text |

Sets that each made the text appear when routed through JS, with no function in common: `malloc` alone, `free`
alone, the six `skia_memGet*`, the six `skia_memSet*`, the canvas, paint, surface and image functions, and
everything not in another set. Sets that did not: the paragraph functions, the font and shaping
functions, and Skiko's own `org_jetbrains_skiko_*` functions.

All pages load the same two Wasm files: `48eb…wasm` is the app, `6c56…wasm` is Skiko. They differ only in the JS
bundle, where `tools/route-skiko-through-js.mjs` replaces the import object entry `'./skiko.mjs': <module namespace>`
with an object whose functions forward to the namespace's.

## Build it

JDK 17 or later:

```
./gradlew wasmJsBrowserDevelopmentExecutableDistribution   # build/dist/wasmJs/developmentExecutable
./gradlew wasmJsBrowserDistribution                        # build/dist/wasmJs/productionExecutable
node tools/route-skiko-through-js.mjs build/dist/wasmJs/developmentExecutable/safari-wasm-repro.js '^free$'
```

Kotlin 2.4.21, Compose Multiplatform 1.13.0, Skiko 0.156.1.
