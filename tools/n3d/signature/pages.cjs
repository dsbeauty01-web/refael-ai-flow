// what each signature page changes on the page it comes from
module.exports = {
  'freeze-world': { from: 'nn-freeze', without: ['room', 'log'], with: ['place', 'sig-freeze'], set: { title: 'Nova: you stop the world', place: { look: 'sky' } } },
  'energy-crew': { from: 'nn-energy', without: ['room', 'log', 'energy', 'try', 'chat', 'listen', 'live', 'brain', 'ends', 'look'], with: ['place', 'sig-crew'], drop: ['arrive', 'energy', 'brain', 'live', 'listen'], set: { title: 'Nova: your crew', place: { look: 'dawn' }, show: [{ mod: 'sig-crew' }, { part: 'done', done: true }], cues: { game: 'freeze', lights: 0, fill: 1 } } },
};
