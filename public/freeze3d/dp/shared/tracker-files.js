/* The body tracker's files (TensorFlow.js + MoveNet, Apache-2.0), served from OUR site first, the public CDN second.
   2026-12-24: Refael's play stood on "This is you! Get ready..." for 3 minutes: the page awaited the CDN with no time limit.
   Every step here has a limit, both games share ONE load, and a failed load can be asked again. */
const HERE = new URL('../vendor/tracker/', import.meta.url).href;
const SRC = [[HERE + 'tf.min.js', 'https://cdn.jsdelivr.net/npm/@tensorflow/tfjs@4.20.0/dist/tf.min.js', () => !!window.tf],
  [HERE + 'pose-detection.min.js', 'https://cdn.jsdelivr.net/npm/@tensorflow-models/pose-detection@2.1.3/dist/pose-detection.min.js', () => !!window.poseDetection]];
export const within = (p, ms, what) => { let t; return Promise.race([p, new Promise((_, no) => { t = setTimeout(() => no(new Error(what + ': no answer in ' + ms / 1000 + ' s')), ms); })]).finally(() => clearTimeout(t)); };
const tag = src => new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => { s.remove(); no(new Error('load ' + src)); }; document.head.appendChild(s); });
async function one([own, cdn, there]){ if (there()) return;
  try { await within(tag(own), 20000, 'tracker file'); if (there()) return; } catch (e) { console.warn('[tracker] own copy failed', e.message); }
  if (!there()) await within(tag(cdn), 20000, 'tracker file (cdn)'); }
let codeP = null;
export function loadTrackerCode(){ codeP ||= (async () => { for (const s of SRC) await one(s); })().catch(e => { codeP = null; throw e; }); return codeP; }
export async function createTracker(){
  const make = extra => poseDetection.createDetector(poseDetection.SupportedModels.MoveNet, { modelType: poseDetection.movenet.modelType.SINGLEPOSE_LIGHTNING, enableSmoothing: true, ...extra });
  try { return await within(make({ modelUrl: HERE + 'model.json' }), 25000, 'tracker model'); }
  catch (e) { console.warn('[tracker] own model failed', e.message); return within(make({}), 25000, 'tracker model (cdn)'); }
}
