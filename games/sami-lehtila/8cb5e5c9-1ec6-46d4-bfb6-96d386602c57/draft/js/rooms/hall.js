// the hall: boxes, shelves and rails full of shoes, coats and hats
export default {
  name: 'Eteinen', wall: 'hall', seed: 0,
  build(room) {
    room.furniture('mirror', 15.1, 0, 0, [], { up: 5.3 });
    room.furniture('rug', 8.9, 4.6, 0, []);
    room.furniture('lamp', 7.7, 0, 0, [], { up: 8.7, cord: 2.1 });
    for (const x of [1.9, 18.1]) room.furniture('hook', x, 0, 0, [], { up: 4.4 });
    room.furniture('shelf', 4.6, 4, 4.8, [2.4, 4.8], { boards: [2.4, 4.8], fill: 'shoes' });
    room.furniture('crate', 2.5, 1.9, 1.3, [1.3], { fill: 'shoes' });
    room.furniture('crate', 10.1, 2.6, 1.8, [1.8], { fill: 'coats' });
    room.furniture('crate', 14.2, 3.4, 2.2, [2.2], { fill: 'shoes' });
    room.furniture('crate', 15.3, 2, 2.2, [4.4], { up: 2.2, fill: 'hats' });
    room.furniture('wallshelf', 9.4, 4, 0, [7], { up: 7, fill: 'hats', coats: 4 });
    room.furniture('wallshelf', 2, 4, 0, [9.3], { up: 9.3, fill: 'hats' });
    room.furniture('wallshelf', 15.4, 3.2, 0, [9.1], { up: 9.1, fill: 'shoes' });
    room.furniture('umbrellas', 13.6, 0, 0, []);
    room.trash([[5.3, 2.4, 'pizza'], [11.4, 7, 'bottle'], [7.7, 8.7, 'paper'], [2.7, 9.3, 'can'], [16.3, 4.4, 'chips'], [17.9, 9.1, 'cup']]);
    room.flinger('sneaker', '#d8483e', 'lentävä lenkkari', 11, 1.6, 3.4, 0, [[7.6, 2.4], [13.4, 0], [6.6, 4.8], [9.2, 0]]);
    room.flinger('pump', '#e07bab', 'lentävä korkokenkä', 12, 1.2, 4.1, 1.7, [[14.7, 2.2], [5.6, 4.8], [15.8, 4.4]]);
    room.flinger('boot', '#8b5a36', 'lentävä saapas', 9, 2.6, 4.7, 3.6, [[11.8, 1.8], [3.4, 1.3], [14.8, 2.2]]);
    room.flinger('hat', '#4a8a72', 'lentävä hattu', 8, .9, 3.8, .9, [[12.9, 7], [4.8, 9.3], [16.4, 9.1], [9.9, 7]]);
    room.flinger('coat', '#5b7d4b', 'lentävä takki', 7, -2.6, 5.2, 2.9, [[10.9, 4.64], [18.1, 4.4], [1.9, 4.4]]);
  },
};
