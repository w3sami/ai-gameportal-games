// The dining room: the blades are heard only as they go by close to him (Sami 27.12.2026).
import { clang, ting, whoosh } from './palette.js';

export default {
  'pyörivä lihakirves': { pass: (s) => { whoosh(s, 330, .32, 0, .3); clang(s, 1500, .02, .08, .3); } },
  'pyörivä veitsi': { pass: (s) => { whoosh(s, 760, .22, 0, .2); ting(s, 3100, .025, .06, .25); } },
};
