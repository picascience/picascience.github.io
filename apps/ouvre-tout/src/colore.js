import H from'highlight.js/lib/common';
import dart from'highlight.js/lib/languages/dart';import haskell from'highlight.js/lib/languages/haskell';import latex from'highlight.js/lib/languages/latex';import matlab from'highlight.js/lib/languages/matlab';import powershell from'highlight.js/lib/languages/powershell';import scala from'highlight.js/lib/languages/scala';import julia from'highlight.js/lib/languages/julia';import glsl from'highlight.js/lib/languages/glsl';import ocaml from'highlight.js/lib/languages/ocaml';
for(const[n,l]of Object.entries({dart,haskell,latex,matlab,powershell,scala,julia,glsl,ocaml}))H.registerLanguage(n,l);
export default H;
