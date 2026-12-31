/* [n34] the very last add-on on New Nova's game pages: after everybody has moved her body, her body is again the game's (S.back), her feet stand again where the pose put them (mods/nn.js, S.plant), and no hand is left inside her (S.clean) */
export async function make() { return { after(dt) { if (window.NN && NN.plant) { NN.back(); NN.plant(); NN.clean(Math.min(dt, .1)); } } }; }
