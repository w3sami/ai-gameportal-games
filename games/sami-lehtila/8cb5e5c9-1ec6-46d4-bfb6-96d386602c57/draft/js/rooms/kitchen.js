// the kitchen: the hob bars the way, so the only way on is over its burners
import { matchbox } from '../props.js';
import { burnerAt, cleaverAt, drawBurner, drawCleaver, drawMouse, drawToast, mouseWays, toastAt } from '../enemies/kitchen.js';

export default {
  wall: 'kitchen', items: { flame: matchbox }, seed: 1378,
  build(room) {
    const [toasterX, toasterUp] = room.anchor('leivänpaahdin', [11.55, 1.9]), TOASTER_HIGH = .8;
    room.furniture('cupboard', 1, 2, 1.7, [9.4], { up: 7.7 });
    room.furniture('hob', 3.2, 3.6, 2, [], { solid: true, burners: [.5, 1.35, 2.25, 3.1] });
    room.furniture('hood', 3.4, 3.2, 1.5, [7], { up: 5.5 });
    room.furniture('counter', 8.3, 5.2, 1.9, [1.9]);
    room.furniture('dishes', 8.8, 1.5, 2.2, [], { up: 1.9 });
    room.furniture('toaster', 0, 1.85, TOASTER_HIGH, [], { up: 0, parent: 'leivänpaahdin' });
    room.furniture('panrack', 9.2, 4.6, 0, [6.8], { up: 6.8, pans: [.5, 2.5] });
    room.furniture('fridge', 16.2, 1.9, 4.6, [4.6]);
    room.furniture('wallshelf', 14.4, 1.8, 0, [6.8], { up: 6.8, fill: 'jars' });
    room.furniture('wallshelf', 16.9, 2, 0, [9.3], { up: 9.3, fill: 'jars' });
    room.trash([[5, 2, 'bottle'], [9.5, 4.1, 'banana'], [12.9, 6.8, 'cup'], [1.8, 9.4, 'pizza'], [17.2, 4.6, 'can'], [18.2, 9.3, 'chips']]);
    const fire = {
      gap: room.knob('lieden liekki', 'polttimien väli sekunteina', [.5, .2, 1]),
      burn: room.knob('lieden liekki', 'palaa sekuntia', [.8, .4, 2]),
      pause: room.knob('lieden liekki', 'tauko kuvioiden välissä', [1.61, .8, 4]),
      high: room.knob('lieden liekki', 'liekin korkeus', [2.7, 1, 4]),
    };
    [3.7, 4.55, 5.45, 6.3].forEach((x, i, all) => room.hazard('lieden liekki', burnerAt(i, all.length, x, 2, fire), drawBurner));
    // from the matches to the pantry door and back; keeps away from the burning match, and cowers when driven to the fridge
    const mouse = mouseWays({
      left: 7.35, right: 17.8,
      period: room.knob('vihainen hiiri', 'edestakaisin sekuntia', [8.6, 4, 16]),
      gap: room.knob('vihainen hiiri', 'pelkää tikkua näin läheltä (ruutua)', [2.5, 1, 8]),
      flee: room.knob('vihainen hiiri', 'pakenee enintään (ruutua/s)', [9, 5, 14]),
      den: room.knob('vihainen hiiri', 'nurkka alkaa kohdasta (x)', [17.15, 16.2, 17.6]),
    });
    room.mind('hiiri', mouse.react);
    room.hazard('vihainen hiiri', mouse.at, drawMouse, { mind: 'hiiri' });
    const shot = {
      pop: room.knob('lentävä paahtoleipä', 'lennon korkeus', [3.4, 1.5, 5]),
      air: room.knob('lentävä paahtoleipä', 'ilmassa sekuntia', [1.1, .6, 2.5]),
    };
    for (const [dx, late] of [[.48, 0], [1.37, .1]]) room.hazard('lentävä paahtoleipä', toastAt(toasterX + dx, toasterUp + .45, toasterUp + TOASTER_HIGH, shot, late), drawToast, { partOf: 'leivänpaahdin' });
    // flies from over the hood to the shelf: always hits him standing on the hood or the rack, and passes over him crouching
    const left = room.knob('pyörivä lihakirves', 'radan vasen pää (x)', [4, 3.8, 8]);
    const flight = {
      period: room.knob('pyörivä lihakirves', 'edestakaisin sekuntia', [4.15, 2.5, 10]),
      top: room.knob('pyörivä lihakirves', 'huippunopeus keskellä (ruutua/s)', [12.1, 4, 20]),
      speed: room.knob('pyörivä lihakirves', 'pyörimisnopeus', [9.54, 3, 36]),
      reach: room.knob('pyörivä lihakirves', 'osuma-alueen säde', [.8, .5, 1.3]),
    };
    room.hazard('pyörivä lihakirves', cleaverAt([left, 15.6], 9.16, flight), drawCleaver);
  },
};
