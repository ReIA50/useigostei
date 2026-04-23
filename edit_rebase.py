import sys
with open(sys.argv[1], 'r', encoding='utf-8') as f:
    lines = f.read()
lines = lines.replace('pick d210bd1', 'edit d210bd1')
with open(sys.argv[1], 'w', encoding='utf-8') as f:
    f.write(lines)
