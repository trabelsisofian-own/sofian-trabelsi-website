#!/usr/bin/env python3
"""Write the free sample (first lesson) of each course into assets/mawadda/samples/.
Usage: python3 tools/mawadda_samples.py /path/containing/course_m1..course_m9
Samples are public by design; only the first lesson is copied."""
import sys, os, json
root = sys.argv[1]
dst = os.path.join(os.path.dirname(__file__), '..', 'assets', 'mawadda', 'samples')
os.makedirs(dst, exist_ok=True)
for i in range(1, 10):
    src = os.path.join(root, f'course_m{i}', 'content.json')
    if not os.path.exists(src): continue
    d = json.load(open(src, encoding='utf-8'))
    out = {'lessons': d['lessons'][:1]}
    json.dump(out, open(os.path.join(dst, f'm{i}.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    print('m%d' % i, 'sample written')
