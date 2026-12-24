// the dining room: china, and a table left as it was
export default {
  name: 'Ruokasali', wall: 'dining', seed: 742,
  build(room) {
    // `who` is a name in furniture/paintings.js
    room.furniture('portrait', 5.8, 0, 0, [], { up: 7.8, who: 'uncle' });
    room.furniture('portrait', 8.1, 0, 0, [], { up: 7.8, who: 'cat' });
    room.furniture('shelf', 2.2, 2.9, 4.9, [2.5, 4.9], { boards: [2.5, 4.9], fill: 'china' });
    for (const x of [7.2, 11.9]) room.furniture('chair', x, 0, 0, []);
    room.furniture('table', 6.4, 6.4, 1.9, [1.9]);
    room.furniture('cake', 8.8, 1.7, 1.8, [3.7], { up: 1.9 });
    room.furniture('wallshelf', 7.2, 4.4, 0, [6.6], { up: 6.6, fill: 'china' });
    room.furniture('wallshelf', 1.8, 2.8, 0, [9.2], { up: 9.2, fill: 'china' });
    room.furniture('shelf', 15.4, 2.9, 4.9, [2.5, 4.9], { boards: [2.5, 4.9], fill: 'china' });
    room.furniture('wallshelf', 13, 2.2, 0, [7.2], { up: 7.2, fill: 'china' });
    room.furniture('wallshelf', 16.8, 2.2, 0, [9.2], { up: 9.2, fill: 'china' });
    room.trash([[3.6, 2.5, 'banana'], [9.65, 3.7, 'can'], [10.9, 6.6, 'cup'], [2.7, 9.2, 'pizza'], [16.6, 2.5, 'bottle'], [18.2, 9.2, 'chips']]);
    room.spinner('cleaver', 'pyörivä lihakirves', 4.4, 1, [5.75, .9], [5.75, 6.4]);
    room.spinner('knife', 'pyörivä veitsi', 4.4, 0, [8, .75], [12, .75]);
    room.spinner('knife', 'pyörivä veitsi', 4.8, 2.2, [12.3, 3], [7.4, 5.5]);
    room.spinner('knife', 'pyörivä veitsi', 3.8, .6, [14.1, .8], [14.1, 5.2]);
    room.spinner('cleaver', 'pyörivä lihakirves', 5.6, 3, [12, 8.1], [17.4, 8.1]);
  },
};
