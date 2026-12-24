// The route arrows of the block model.
import { X, LIFT, START, E, MID, WEST, inRoom, roofTop, attic, second, first, cellar, sewer } from './house.js';

// `short` marks a way back to the middle.
const at = (f, up = 1) => f - up, cx = LIFT.x + LIFT.w / 2, up = X.hallHatch;
const route = (n, color, name, pts, ...shorts) => [{ n, color, name, pts }, ...shorts.map((p) => ({ n, color, short: true, pts: p }))];
const { cellarHatch, atticHatch, sewerHatch, manholeE, manholeW, skylight, fire } = X, wc = inRoom(2, .5), stove = inRoom(2, .25);
export const ROUTES = [
  ...route(1, '#ffd24a', 'Alku: kellarin avain', [[START.x, at(0)], [inRoom(3, .5), at(0)]]),
  ...route(2, '#ff8a3d', 'Kellari: sähköt ja sorkkarauta', [[inRoom(3, .4), at(0, 2)], [cellarHatch, at(0, 2)], [cellarHatch, at(cellar)], [inRoom(9, .5), at(cellar)]],
    [[inRoom(9, .4), at(cellar, 2)], [cx, at(cellar, 2)], [cx, at(0)]]),
  ...route(3, '#fff06b', 'Länsisiipi: patterit lelusta, kaukosäädin pöntöstä, TV', [[cx, at(0, 2)], [cx, at(first)], [X.balcony, at(first)], [X.balcony, at(second)], [wc, at(second)], [up, at(second)], [up, at(first, 2)], [inRoom(3, .5), at(first, 2)]]),
  ...route(4, '#c9a2ff', 'Kirjasto: käännä kirjat, salakäytävä', [[up + 1, at(first, 3)], [X.passage, at(first, 3)], [X.passage, at(second, 2)]],
    [[X.passage - 1, at(second, 2)], [up + 1, at(second, 2)]]),
  ...route(5, '#ffffff', 'Tuli liedeltä länsitakkaan', [[stove, at(0, 3)], [cx - 1, at(0, 3)], [cx - 1, at(first, 5)], [WEST, at(first, 5)]]),
  ...route(6, '#ff5d8f', 'Itäsiipi: malja ja saappaat, takapiha', [[X.passage + 1, at(second, 2)], [inRoom(7, .5), at(second, 2)], [fire, at(second, 2)], [fire, at(0)]],
    [[E + 2, at(0, 2)], [cx + 2, at(0, 2)]], [[cx + 2, at(first, 2)], [E + 2, at(first, 2)]], [[inRoom(7, .4), at(second, 3)], [cx, at(second, 3)], [cx, at(first, 3)]]),
  ...route(7, '#5fe08a', 'Viemäri: ullakon avain', [[E + 5, at(0)], [manholeE, at(0)], [manholeE, at(sewer)], [inRoom(1, .3), at(sewer)]],
    [[inRoom(1, .4), at(sewer, 2)], [sewerHatch, at(sewer, 2)], [sewerHatch, at(cellar)]], [[inRoom(1, .2), at(sewer, 2)], [manholeW, at(sewer, 2)], [manholeW, -.6]]),
  ...route(8, '#6cc8ff', 'Ullakko ja katto', [[cx + 1, at(second)], [atticHatch, at(second)], [atticHatch, at(attic)], [skylight, at(attic)], [skylight, at(roofTop(skylight), 2)], [MID, at(roofTop(MID), 4)], [E + 3, at(attic)]],
    [[E + 4.2, at(attic, 0)], [E + 4.2, at(second)]], [[skylight - 2, at(roofTop(skylight), 2)], [-2.8, at(attic)], [-2.8, at(second)]]),
];
