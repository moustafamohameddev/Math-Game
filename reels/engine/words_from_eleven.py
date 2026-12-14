#!/usr/bin/env python3
"""Turn the ElevenLabs `words` array (saved as JSON) into words.js, dropping audio tags like [warmly].
Usage: python3 words_from_eleven.py words.json ../episodes/<ep>/words.js"""
import json, sys
w = json.load(open(sys.argv[1]))
out = [dict(text=x['text'], start=x['start'], end=x['end']) for x in w
       if x.get('type', 'word') == 'word' and not x['text'].startswith('[') and not x['text'].endswith(']')]
open(sys.argv[2], 'w').write('window.VO_WORDS=' + json.dumps(out, ensure_ascii=False) + ';\n')
for i, x in enumerate(out): print(i, x['text'], x['start'])
