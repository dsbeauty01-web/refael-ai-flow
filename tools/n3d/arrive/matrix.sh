#!/bin/sh
# The whole test of arrival and ending (lane n40 MAGIC): films every case, one contact sheet and one json of measured times per case. sh tools/n3d/arrive/matrix.sh [out dir] [only: a word of the case name]
# Sizes: 384x693 at 2.81 pixels a point (the owner's phone), 390x844, 1536x826 at 1.25 (his laptop). Normal and 4 times slowed processor. Loading of 3, 10, 30 s and loading that fails.
# First visit, return visit, visit after 8 days, leaving in the middle. Reduce motion, the simple version. Then LOOK at the sheets.
O=${1:-/dev/shm/magic/out/mx}; ONLY=$2; mkdir -p $O; cd "$(dirname "$0")/../../.."; export NODE_PATH=${NODE_PATH:-/opt/npm-tools/node_modules}
F() { n=$1; shift; case "$n" in *$ONLY*) ;; *) return;; esac; timeout 560 node tools/n3d/arrive/film.cjs "$@" sheet=1 out=$O/$n | cut -c1-560 | sed "s/^/$n  /"; }
E="0.05,0.35,0.6,0.85,1.1,1.5,3"
S="0.2,0.9,1.5,1.8,2.1,2.4,2.8,3.2,3.7,4.3,5,5.8"
F slow-motion-a   magic-demo size=384x693 dpr=2 enter=$S until=here max=60 extra="&simple=0&arrive=a&slowmo=4"
F slow-motion-b   magic-demo size=384x693 dpr=2 enter=$S until=here max=60 extra="&simple=0&arrive=b&slowmo=4"
F slow-motion-c   magic-demo size=384x693 dpr=2 enter=$S until=here max=60 extra="&simple=0&arrive=c&slowmo=4"
F phone-first-a   magic-demo size=384x693 dpr=2.81 enter=$E bye=1 until=buttons max=90 stills=0.4,1,2.5 extra="&simple=0&arrive=a"
F phone-first-b   magic-demo size=384x693 dpr=2.81 video=1 enter=$E bye=1 until=buttons max=90 stills=0.4,1,2.5 tap=1.5 extra="&simple=0&arrive=b"
F phone-first-c   magic-demo size=384x693 dpr=2.81 enter=$E bye=1 until=buttons max=90 stills=0.4,1,2.5 extra="&simple=0&arrive=c"
F tall-first-b    magic-demo size=390x844 enter=$E bye=1 until=buttons max=90 stills=0.4,1,2.5 extra="&simple=0&arrive=b"
F laptop-first-a  magic-demo size=1536x826 dpr=1.25 enter=$E bye=1 until=buttons max=90 stills=0.4,1,2.5 extra="&simple=0&arrive=a"
F laptop-back-c   magic-demo size=1536x826 dpr=1.25 enter=0.3,0.8,1.3,3,5.5,8,11 bye=1 until=buttons max=100 stills=0.4,1 extra="&simple=0&arrive=c&visit=back"
F phone-back-a    magic-demo size=384x693 dpr=2.81 video=1 enter=0.3,0.8,1.3,3,5.5,8,11 bye=1 until=buttons max=100 stills=0.4,1 extra="&simple=0&arrive=a&visit=back"
F phone-long-b    magic-demo size=384x693 dpr=2.81 enter=0.3,0.8,1.3,3,5.5,8,11 bye=1 until=buttons max=100 stills=0.4,1 extra="&simple=0&arrive=b&visit=long"
F phone-rio-back  magic-demo size=384x693 dpr=2.81 enter=0.3,0.8,1.3,3,5.5,8,11 bye=1 until=buttons max=100 stills=0.4,1 extra="&simple=0&arrive=a&visit=back&who=rio"
F phone-nn-first  magic-demo size=384x693 dpr=2.81 enter=$E bye=1 until=buttons max=100 stills=0.4,1 extra="&simple=0&arrive=c&who=nn"
F slowcpu-first-b magic-demo size=384x693 dpr=2.81 cpu=4 enter=$E bye=1 until=buttons max=200 stills=0.5,1,2,4,8 extra="&simple=0&arrive=b"
F slowcpu-simple  magic-demo size=384x693 dpr=2.81 cpu=4 enter=0.1,0.3,0.6,1.5 until=here max=120 stills=0.5,1,2,4,8 extra="&arrive=simple"
F load3-a         magic-demo size=390x844 load=3 enter=$E until=here max=60 stills=0.4,1,2,3,4 extra="&simple=0&arrive=a"
F load10-c        magic-demo size=390x844 load=10 enter=$E until=here max=60 stills=0.4,2,5,9,11 extra="&simple=0&arrive=c"
F load30-b        magic-demo size=390x844 load=30 enter=$E until=here max=90 stills=0.4,5,9,15,25,31 tap=6 extra="&simple=0&arrive=b"
F loadfail-b      magic-demo size=390x844 load=fail until=fail max=40 stills=0.4,1.5 extra="&simple=0&arrive=b"
F calm-first      magic-demo size=390x844 calm=1 enter=0.1,0.3,0.6,1.5,3 bye=1 until=buttons max=90 stills=0.4,1,2.5 extra="&simple=0&arrive=b"
F game-up-leave   t-up size=384x693 dpr=2.81 enter=0.4,1.2,2.6 play=finger playAfter=2.4 leave=12 max=140 stills=0.4,1 extra="&simple=0"
F game-energy-end t-energy size=384x693 dpr=2.81 play=cam playAfter=0.5 bye=1 until=buttons max=520 extra="&bot=1&wb=good&simple=0"
F game-up-still   t-up size=384x693 dpr=2.81 play=cam playAfter=0.5 bye=1 until=buttons max=520 extra="&bot=1&wb=still&simple=0"
echo done: $O
