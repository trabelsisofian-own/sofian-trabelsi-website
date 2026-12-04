#!/usr/bin/env python3
"""Lock a Mawadda course for subscribers.

The site is static, so course material is never stored in plain text.
`build` encrypts a course (lessons, workshops, book) with a random key and
wraps that key once per subscriber code. The page only decrypts in the
browser when a valid code is typed.

Usage (keep SOURCE and CODES files OUTSIDE this public repository):
  python3 tools/mawadda_lock.py build m3 /private/m3_content.json /private/m3_codes.txt
  python3 tools/mawadda_lock.py newcodes 20          # print 20 fresh codes

CODES file: one code per line (optionally "code  # subscriber name").
To add a subscriber add a line and rebuild; to revoke, remove the line,
rebuild and publish (copies already downloaded stay readable).
SOURCE json: {"intro": "...", "lessons":[{"title","html"}],
              "workshops":[{"title","html"}], "book":{"title","html"}}
"""
import sys, os, json, base64, secrets
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
from cryptography.hazmat.primitives.kdf.pbkdf2 import PBKDF2HMAC
from cryptography.hazmat.primitives import hashes

ITER = 200_000
b64 = lambda b: base64.b64encode(b).decode()
norm = lambda c: ''.join(c.split()).replace('-', '').upper()

def kdf(code, salt):
    return PBKDF2HMAC(hashes.SHA256(), 32, salt, ITER).derive(norm(code).encode())

def build(cid, src, codes_file):
    content = open(src, encoding='utf-8').read()
    json.loads(content)
    codes = []
    for line in open(codes_file, encoding='utf-8'):
        c = line.split('#')[0].strip()
        if c: codes.append(c)
    if not codes: sys.exit('no codes')
    key, iv = secrets.token_bytes(32), secrets.token_bytes(12)
    out = {'v': 1, 'iter': ITER, 'iv': b64(iv), 'ct': b64(AESGCM(key).encrypt(iv, content.encode(), None)), 'wraps': []}
    for c in codes:
        salt, wiv = secrets.token_bytes(16), secrets.token_bytes(12)
        out['wraps'].append({'salt': b64(salt), 'iv': b64(wiv), 'ct': b64(AESGCM(kdf(c, salt)).encrypt(wiv, key, None))})
    dst = os.path.join(os.path.dirname(__file__), '..', 'assets', 'mawadda', 'locked', cid + '.json')
    json.dump(out, open(dst, 'w'), separators=(',', ':'))
    print('wrote', os.path.normpath(dst), 'with', len(codes), 'codes')

def newcodes(n):
    al = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
    for _ in range(n):
        print('-'.join(''.join(secrets.choice(al) for _ in range(4)) for _ in range(3)))

if __name__ == '__main__':
    a = sys.argv[1:]
    if a[:1] == ['build'] and len(a) == 4: build(*a[1:])
    elif a[:1] == ['newcodes'] and len(a) == 2: newcodes(int(a[1]))
    else: print(__doc__)
