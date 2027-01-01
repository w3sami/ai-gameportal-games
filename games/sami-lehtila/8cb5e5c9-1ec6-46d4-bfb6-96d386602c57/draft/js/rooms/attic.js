// the attic: one space the whole house long, x 0..200, under the slanting roof
import { bikeAt, bikeMind, covered, dangler, danglerAt, eyesIn, ghost, ghostAt, hopperAt, lasers, lasersAt, mattressAt, mattressMind, parrot, parrotAt, rat, scurryAt, snapper, snapperOf, speedLines, stopperAt, TRUNK, trunk, wanderer, wandererAt } from '../enemies/attic.js';
import { bike, springs } from '../enemies/junk-room.js';
import { board, bracketShelf, bulb, darkness, ironPlate, joists, lever, liana, mazeDark, packingCase, planking, rafter, relative, stored, timerSwitch } from '../furniture/attic.js';
import { mattress } from '../furniture/junk-room.js';
import { MATTRESS } from './junk-room-plan.js';
import { BULBS, HIGH_BEDS, LIANAS, LOW_BEDS, MAZE, PORTRAITS, STORE, SWITCH, TIMERS, WEST, WEST_CRATES, WEST_FLOORS, WEST_WALLS, lampOf, lights, roofAt, timerName, timers } from './attic-plan.js';

export default {
  wall: planking,
  build(room) {
    // The lianas hang from the roof, the middle one from the ridge, and all end at one height, `low`. The mattress under the first
    // throws him straight up to it, and then it is from one to the next to the board at the east end, which nothing else leads to.
    // The trash floats at several heights between them, some of it only for who climbs. East of each of the first four lies
    // one of four low mattresses in a row, the first of them close to the high one: they catch some of those who fall, and throw him over
    // the snapping plants that stand between them. They do not throw him up to the shelf over each plant nor to the lianas: for those
    // he goes back to the high one. The mattress on a shelf throws him to the trash over it and on to the end of the liana that it is under. Two parrots fly between the lianas, over the head of who hangs at the end of one, and on either
    // side of the middle one a spider goes up and down on its thread, halfway to the next: one is up while the other is down.
    const [mid, low] = room.anchor('liaanit', [100, 12]), own = { partOf: 'liaanit' }, gap = room.knob('liaanit', 'liaanien väli', [8.27, 7, 9.5]);
    const at = (n) => mid + (n - (LIANAS - 1) / 2) * gap, first = at(0), last = at(LIANAS - 1), goal = 8.4;
    for (let n = 0; n < LIANAS + 1; n++) { // the rafter, a length for each gap: the ridge is where two of them meet
      const [a, b] = [at(n - 1), at(n)], up = Math.min(roofAt(a), roofAt(b));
      room.furniture(rafter, a, gap, 0, [], { ...own, up, rise: roofAt(b) - roofAt(a) });
    }
    const layBed = (name, x, bounce, look, foot = 0) => { // x: its left end; foot: how high what it stands on is
      const [bed, up] = room.anchor(name, [x, foot]), onBed = { partOf: name };
      if (foot) room.furniture(bracketShelf, bed, MATTRESS.w, 0, [], { ...onBed, up });
      room.furniture(mattress, bed, MATTRESS.w, MATTRESS.up, [up + MATTRESS.sunk], { ...onBed, up, bounce });
      room.mind(name, mattressMind(bed, up));
      room.hazard(name, mattressAt(bed, up), look, { ...onBed, mind: name }); // harmless; drawn over the straight edge of its level
    };
    layBed('jousipatja', first - MATTRESS.w / 2, 11, covered('#ff3b30', '#ffe9d0'));
    const bedAt = (n) => at(n) + LOW_BEDS.aside; // the middle of the n-th low one, or a place between two
    for (let n = 0; n < LOW_BEDS.count; n++) layBed(`matala patja ${n + 1}`, bedAt(n) - MATTRESS.w / 2, LOW_BEDS.bounce, springs);
    for (let n = 1; n < LIANAS - 1; n++) layBed(`hyllyn patja ${n}`, at(n) - MATTRESS.w / 2, HIGH_BEDS.bounce, covered('#ffc21a', '#a8560f'), HIGH_BEDS.up);
    // one between each two low mattresses, as tall as two of him. It sways, and when he is near it snaps at him now and then, as far to the side as up. It dozes,
    // bent down over its pot, for a part of its round: then who walks can jump over it
    [['läntinen lihansyöjäkasvi', '#d6336c'], ['keskimmäinen lihansyöjäkasvi', '#8e44c9'], ['itäinen lihansyöjäkasvi', '#e2632b']].forEach(([label, color], n) => {
      const its = (name, range) => room.knob(label, name, range);
      const plant = snapperOf(bedAt(n + .5), { tall: its('korkeus', [3, 1.8, 4]), wide: its('huojunta sivulle', [.6, 0, 1.4]), bite: its('yhden näykkäisyn kesto (s)', [.65, .35, 2]),
        eager: its('kuinka herkästi näykkää, 1 = aina', [.6, 0, 1]), awake: its('valveilla (s)', [2.6, 1, 8]), nap: its('torkkuu (s)', [1.3, .4, 5]), ahead: n / 3 });
      room.mind(label, plant.mind); room.hazard(label, plant.at, snapper(color), { mind: label });
    });
    room.furniture(board, last + 5.5, 6, 0, [goal], { ...own, up: goal, chains: [5.75, 11.25].map((d) => roofAt(last + d) - goal) });
    const swing = (name, range) => room.knob('liaanit', name, range); // shown with the whole group, which the first click on a liana chooses. More degrees than 71 would take him through the roof
    const most = swing('kuinka pitkälle liaani heilahtaa (astetta)', [34.45, 30, 71]) * Math.PI / 180, push = swing('kuinka lujaa kyydissä kerää vauhtia', [3, 1.5, 14]), climb = swing('kuinka nopeasti kiipeää', [3.6, 1.5, 8]);
    for (let n = 0; n < LIANAS; n++) room.swing(`liaani ${n + 1}`, at(n), { ...own, up: roofAt(at(n)), long: roofAt(at(n)) - low, look: liana, most, push, climb });
    // [label, x, height over the lianas' ends, tiles to either side, tiles up and down, seconds a round, where on it it starts, colours]
    [['punainen papukaija', at(1) + 2.55, 3, 5.9, .84, 11.55, 0, '#e2403a', '#3f7fd6'], ['sininen papukaija', at(3) + 5.7, 3.45, 7.9, 1.4, 7.9, .5, '#3f9be0', '#e8a02c']].forEach(([label, x, over, wide, high, round, ahead, body, wing]) => {
      const fly = (name, range) => room.knob(label, name, range);
      room.hazard(label, parrotAt(x, low + fly('korkeus liaanien päistä', [over, 1, 7]), fly('lennon leveys sivulle', [wide, 2, 14]), fly('lennon korkeusvaihtelu', [high, 0, 4]), fly('kierroksen kesto (s)', [round, 3, 15]), ahead), parrot(body, wing), own);
    });
    [['läntinen hämähäkki', 1.5, 0], ['itäinen hämähäkki', 2.5, .5]].forEach(([label, n, ahead]) => {
      const yoyo = (name, range) => room.knob(label, name, range), x = at(n), hook = roofAt(x);
      room.hazard(label, danglerAt(x, hook, low + yoyo('alin kohta liaanien päistä', [6, -4, 6]), low + yoyo('ylin kohta liaanien päistä', [10, 3, 10]), yoyo('kierroksen kesto (s)', [3.8, 1.5, 10]), ahead), dangler, own);
    });
    // the maze: three corridors one over another, joined at the east end by a packing case and at the west end by a chest and a shelf on the loft's wall
    const [mx] = room.anchor('sokkelo', [MAZE.x, 0]), inMaze = { partOf: 'sokkelo' }, { lower, upper, step, shelf, chest, nook, plate, thick } = MAZE, mazeX = (x) => x - MAZE.x + mx;
    room.furniture(joists, mx, lower.w, 0, [lower.up], { ...inMaze, up: lower.up, thick, posts: [7.5, 15, lower.w - .5], legs: lower.up });
    room.furniture(joists, mazeX(upper.x), upper.w, 0, [upper.up], { ...inMaze, up: upper.up, thick, posts: [.5, 7.4], legs: upper.up - lower.up });
    room.furniture(packingCase, mazeX(step.x), step.w, step.up, [step.up], inMaze);
    room.furniture(ironPlate, mazeX(plate.x), plate.w, 0, [upper.up], { ...inMaze, up: upper.up, solid: thick });
    room.furniture(packingCase, mx + .3, chest.w, chest.h, [lower.up + chest.h], { ...inMaze, up: lower.up });
    for (const { w, up } of [shelf, nook]) room.furniture(bracketShelf, mx + .3, w, 0, [up], { ...inMaze, up });
    // on the maze's floor two rats, each with half of the corridor
    [['läntinen rotta', 1.6, 11.4, 0, '#8d93b0'], ['itäinen rotta', 13, 23, .4, '#a7a08f']].forEach(([label, from, to, ahead, fur]) => {
      const runs = (name, range) => room.knob(label, name, range);
      room.hazard(label, scurryAt(mx + from, mx + to, runs('juoksuvauhti', [3.4, 1, 8]), runs('nuuskii päässä (s)', [1, .4, 4]), ahead), rat(fur), inMaze);
    });
    // and on its back wall four spiders: two keep to the corridor between the two floors, high enough not to be met by who jumps over a rat below;
    // the other two to the open west end and what is over the upper floor
    const corridor = [[mx + 9, mx + 22.5, lower.up + 1.45, upper.up - thick - .4]], over = (x) => roofAt(MAZE.x + x - mx) - .8;
    const above = [[mx + .8, mx + 7.2, lower.up + 1.45, over], [mazeX(upper.x) + .5, mazeX(upper.x) + 8, upper.up + .45, over]], gate = [mx + 7.2, upper.up + 1.3];
    [['käytävän seinähämähäkki', corridor, null, 1.9, 77, '#c2336b'], ['käytävän toinen seinähämähäkki', corridor, null, 1.6, 901, '#2478c8'],
      ['ylätason seinähämähäkki', above, gate, 2.3, 4242, '#7a2fc0'], ['ylätason toinen seinähämähäkki', above, gate, 1.8, 3107, '#1f9a8a']].forEach(([label, areas, gate, speed, seed, color]) => {
      const walks = (name, range) => room.knob(label, name, range);
      room.hazard(label, wandererAt(areas, gate, walks('kävelyvauhti', [speed, .5, 6]), walks('seisoo paikallaan (s)', [.6, 0, 4]), walks('koko', [.5, .3, 1.5]), seed), wanderer(color), inMaze);
    });
    // after the maze it is dark all the way to the end, where the switch is. The eyes in the dark hurt nobody: with the light on they are seen to be portraits
    const lit = { mind: 'valot' }; room.mind(lit.mind, lights, { stays: true });
    for (const { x, up, ...of } of PORTRAITS) room.furniture(relative, x, 0, 0, [], { ...lit, ...of, at: x, up });
    for (const [x, long] of BULBS) room.furniture(bulb, x, 0, 0, [], { ...lit, up: roofAt(x), long });
    room.furniture(lever, SWITCH.x, 0, 0, [], lit); room.press(SWITCH.name, SWITCH.x);
    room.light('pimeys', darkness(PORTRAITS, BULBS, room.knob('relative', 'silmät aukeavat keskimäärin (s) välein', [6, 2, 15]), room.knob('relative', 'silmät auki (s)', [2.4, .6, 6])), lit);
    // on the floor under the loft, clear of the hatch's ladder and of the maze
    const ride = (name, range) => room.knob('itsekseen ajava polkupyörä', name, range), pace = ride('vauhti', [4.6, 2, 9]), turn = ride('kääntymisen kesto (s)', [.8, .3, 2]);
    room.mind('polkupyörä', bikeMind(pace, turn, ride('kiihdytys (kertaa vauhti)', [1.9, 1, 3]), ride('huomaa (ruudun päästä)', [14, 4, 18]), ride('ei huomaa ennen käännöstä (pyörän mittaa)', [1.5, 0, 4])));
    room.hazard('itsekseen ajava polkupyörä', bikeAt(pace, turn, ride('mutkittelu', [.25, 0, .8])), (g, h, t) => { speedLines(g, h, t); bike(g, h, t); }, { mind: 'polkupyörä' });
    // The storeroom on posts between the skylight's ladder and the lianas, clear of the swing of the first one. Its walls leave open the top floor to the east, and the lowest floor has a hole at its west end
    const [sx] = room.anchor('varasto', [STORE.x, 0]), inStore = { partOf: 'varasto' }, [ground, second, third] = STORE.floors.map(([, , up]) => up), east = sx + STORE.w - STORE.wall, wall = (x, from, to) => room.ledge(x, to, STORE.wall, { ...inStore, solid: to - from });
    STORE.floors.forEach(([from, to, up], n) => room.furniture(joists, sx + from, to - from, 0, [up], { ...inStore, up, thick: STORE.thick, solid: STORE.thick, ...(n ? {} : { posts: [.6, (to - from) / 2, to - from - .6], legs: up }) }));
    wall(sx, ground - STORE.thick, roofAt(sx)); wall(east, ground, third - STORE.thick);
    [[third, ['crates', 2.9], ['suitcases', 7.5], ['cartons', 9.3]], [second, ['sacks', 2.6], ['cartons', 4.8], ['barrels', 7.4], ['tins', 9.7]], [ground, ['tins', 3], ['carpets', 4.9], ['crates', 7.2], ['suitcases', 10.1], ['sacks', 11.8]]].forEach(([up, ...piles]) => { for (const [what, x] of piles) room.furniture(stored, sx + x, 0, 0, [], { ...inStore, up, what }); });
    // The upper trunk uses all of its floor but as much as one trunk is wide at the east end, where he comes in. The lower one keeps clear of where he drops in and out
    const its = (label, name, range) => room.knob(label, name, range), UPPER = 'ylempi matka-arkku', LOWER = 'alempi matka-arkku', LASER = 'hälytyslaserit', [left, right] = STORE.floors[2];
    room.hazard(UPPER, hopperAt(sx + left + TRUNK.w / 2, sx + right - TRUNK.w * 1.5, third, Math.round(its(UPPER, 'hyppyjä suuntaansa', [5, 3, 8])), its(UPPER, 'yhden hypyn kesto (s)', [.6, .35, 1.2]), its(UPPER, 'hypyn korkeus', [.8, .2, 2])), trunk, inStore);
    const far = its(LOWER, 'matka kolmella hypyllä', [TRUNK.w, .8, 3]); room.hazard(LOWER, stopperAt(sx + 10.2, ground, Math.floor(6.6 / far), far, its(LOWER, 'yhden hypyn kesto (s)', [.35, .2, .8]), its(LOWER, 'suu auki (s)', [1.3, .5, 4])), trunk, inStore);
    room.hazard(LASER, lasersAt(sx, second, its(LASER, 'palaa (s)', [1.6, .6, 4]), its(LASER, 'tauko (s)', [.35, 0, 2]), its(LASER, 'varoittaa (s)', [.75, .2, 2])), lasers, inStore);
    // The dark maze at the west end. Four switches light a lamp each for a while. Three ghosts fly to and fro through its floors and walls,
    // each on its own slant, and their ways cross. The steep one goes from west of the rat's run to the edge of the dark, as steeply as the roof lets it. Nobody there minds the light.
    const dark = { mind: 'ajastinvalot' }, { middle, top, crate } = WEST, burns = room.knob('timerSwitch', 'valo palaa (s)', [8, 3, 10]), lamps = TIMERS.map((_, n) => lampOf(n, burns)); room.mind(dark.mind, timers, { stays: true });
    for (const [from, to, up, posts] of WEST_FLOORS) room.furniture(joists, from, to - from, 0, [up], { up, thick: WEST.thick, posts, legs: up === top ? top - middle : up });
    for (const [x, foot] of WEST_WALLS) { const high = (foot ? top : middle) - WEST.thick - foot; room.ledge(x, foot + high, WEST.wall, { solid: high }); }
    for (const [x, up] of WEST_CRATES) room.furniture(packingCase, x, crate.w, crate.h, [up + crate.h], { up });
    TIMERS.forEach(({ at: [x, up], lamp: [lx, lup] }, n) => {
      const over = Math.min(roofAt(lx), ...WEST_FLOORS.filter(([a, b, f]) => lx > a && lx < b && f > lup).map(([, , f]) => f - WEST.thick));
      room.furniture(timerSwitch, x, 0, 0, [], { ...dark, up, n, last: burns }); room.press(timerName(n), x, { up }); room.furniture(bulb, lx, 0, 0, [], { ...dark, up: over, long: over - lup - .3, shines: lamps[n] });
    });
    const paces = (label, from, to, ahead) => { const at = ghostAt(from, to, room.knob(label, 'vauhti', [3, .8, 7]), ahead); room.hazard(label, at, ghost); return [at, eyesIn.ghost]; };
    const RAT = 'pimeän rotta', SPIDER = 'pimeän seinähämähäkki';
    const ratAt = scurryAt(39, 52.6, its(RAT, 'juoksuvauhti', [3.4, 1, 8]), its(RAT, 'nuuskii päässä (s)', [1, .4, 4]), .2), spiderAt = wandererAt([[42.4, 50.4, top + .45, (x) => roofAt(x) - .8]], null, its(SPIDER, 'kävelyvauhti', [1.8, .5, 6]), its(SPIDER, 'seisoo paikallaan (s)', [.6, 0, 4]), its(SPIDER, 'koko', [.5, .3, 1.5]), 5150);
    room.hazard(RAT, ratAt, rat('#7d8296')); room.hazard(SPIDER, spiderAt, wanderer('#b8472f'));
    room.light('länsipään pimeys', mazeDark(TIMERS, lamps, [paces('nouseva lakanakummitus', [14, .1], [47, 8.7], 0), paces('laskeva lakanakummitus', [30, 4.3], [52, .1], .4), paces('jyrkkä lakanakummitus', [38, .1], [56, 10.8], .7), [ratAt, eyesIn.rat], [spiderAt, eyesIn.spider]]), dark);
    // [how far along the lianas, height, kind]
    const afloat = [[.5, 12.6, 'sock'], [1.28, 16.6, 'banana'], [2.1, 19.4, 'fish'], [3.5, 15, 'chips'], [1, 9.4, 'bottle'], [2, 9.4, 'noodles'], [3, 9.4, 'cup']].map(([n, up, kind]) => [at(n), up, kind, own]); // for who swings, and the last three for who a shelf's mattress throws
    afloat.push([bedAt(3), 6.3, 'sardines', own]); // for who bounces on the last low one
    // at each snapping plant one in the air under its shelf, for who a low mattress throws, and on the floor east of it one within its bite
    afloat.push(...[[1, -.38, 5.1, 'apple'], [2, -.1, 5.5, 'can'], [3, -.12, 5.5, 'pizza'], [2, 1.15, 0, 'drumstick'], [3, 1.13, 0, 'banana']].map(([n, dx, up, kind]) => [at(n) + dx, up, kind, own]));
    room.trash([[10.6, 0, 'can'], [38.4, 0, 'drumstick'], [25, WEST.middle, 'paper'], [42.2, WEST.top, 'chips'], [sx + 3.4, third, 'sock', inStore], [sx + 4.4, second, 'cup', inStore], [sx + 7.1, second, 'fish', inStore], [sx + 10.6, second, 'pizza', inStore], [sx + 13.4, 9.8, 'banana', inStore], [sx + 4, ground, 'sardines', inStore], ...afloat, [last + 9, goal, 'pizza', own], [191.2, 0, 'bottle'], [mx + 1.3, lower.up + chest.h, 'cup', inMaze], [mx + .85, nook.up, 'sock', inMaze], [mazeX(157.5), upper.up, 'balloon', inMaze]]);
  },
};
