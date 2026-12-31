/* stops the local Postgres of the stand-in:   node tools/app/test/standin/stop.cjs */
require('./pg.cjs').stop(); console.log('[standin] database server stopped');
