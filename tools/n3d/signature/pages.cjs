// what each signature page changes on the page it comes from
module.exports = {
  'freeze-world': { from: 'nn-freeze', without: ['room', 'log'], with: ['place', 'sig-freeze'], set: { title: 'Nova: you stop the world', place: { look: 'sky' } } },
};
