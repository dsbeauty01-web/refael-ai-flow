/* [n34] the very last add-on on New Nova's game pages: after everybody has moved her body, her feet stand again where the pose put them (mods/nn.js, S.plant) */
export async function make() { return { after() { if (window.NN && NN.plant) NN.plant(); } }; }
