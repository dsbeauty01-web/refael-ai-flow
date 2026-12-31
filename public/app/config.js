/* Where the account service of the app lives (lane n42-app). Plan: tools/app/PLAN-APP.md part 8.
   These two values are public by design: the address of the project and its public key. The public
   key alone opens nothing: the row rules in tools/app/db/ decide. No other key may ever be put here.
   For tests the address can be changed in two ways:
     1. set window.NOVA_APP_CONFIG_TEST = {url, key} before this file loads;
     2. open the app with ?api=http://localhost:54399 (and &apikey=... when the key differs).
        This works ONLY when the page itself is on localhost AND the api address is on localhost,
        so a link sent to somebody can never point the real app at another server. */
(function (w) {
  'use strict';
  var cfg = {
    url: 'https://c--c4c281d1-d394-4ead-b316-54302d08fab4-prod.lovable.cloud',
    key: 'sb_publishable_2X4rCC5fSg24Tuuo4aIT3w_mcvtbUsK',
    test: false
  };
  var STANDIN_KEY = 'sb_publishable_standin_local_only';
  function local(host) { return host === 'localhost' || host === '127.0.0.1' || host === '[::1]'; }
  try {
    var pre = w.NOVA_APP_CONFIG_TEST;
    if (pre && pre.url && pre.key) cfg = { url: String(pre.url), key: String(pre.key), test: true };
    else if (w.location && local(w.location.hostname)) {
      var q = new URLSearchParams(w.location.search), api = q.get('api');
      if (api) { var u = new URL(api); if (local(u.hostname) && /^https?:$/.test(u.protocol)) cfg = { url: u.origin, key: q.get('apikey') || STANDIN_KEY, test: true }; }
    }
  } catch (e) { }
  w.NOVA_APP_CONFIG = cfg;
})(window);
