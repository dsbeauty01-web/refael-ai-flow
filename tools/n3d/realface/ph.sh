cd /home/claude/w; DS=2.81 NOUI=${NOUI-1} node pg.cjs $1 "${2:-}" ${3:-1.5} 384x693 nova-real "$4" 2>&1 | grep -v "GPU stall\|KHR_par"
