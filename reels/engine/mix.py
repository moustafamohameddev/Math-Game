#!/usr/bin/env python3
"""Audio mix: VO (delayed by lead) + whoosh on scene cuts + glow on lanterns + ambience per scene. Usage: python3 mix.py timeline.json vo.mp3 out.wav"""
import json, subprocess, sys
tl = json.load(open(sys.argv[1])); vo, out = sys.argv[2], sys.argv[3]
total, lead = tl['total'], tl['lead']
A = 'assets/'
def sh(c): subprocess.run(c, shell=True, check=True)
sh(f'ffmpeg -v error -y -f lavfi -i "anoisesrc=d=0.7:c=pink:a=0.6" -af "highpass=f=300,lowpass=f=3500,afade=t=in:d=0.4:curve=exp,afade=t=out:st=0.4:d=0.3,volume=0.3" -ar 48000 -ac 2 {A}whoosh.wav')
sh(f'ffmpeg -v error -y -f lavfi -i "anoisesrc=d=1.4:c=brown:a=0.7" -af "lowpass=f=900,afade=t=in:d=0.25,afade=t=out:st=0.3:d=1.1,volume=0.45" -ar 48000 -ac 2 {A}glow.wav')
NIGHT = {'night', 'predawn', 'sunset'}
ins = ['-i', vo]; fl = [f'[0:a]aresample=48000,aformat=channel_layouts=stereo,adelay={int(lead*1000)}|{int(lead*1000)}[vo]']; lab = ['[vo]']; n = 1
for k, s in enumerate(tl['scenes']):
    if k > 0:
        d = int(max(0, s['a'] - .35) * 1000); ins += ['-i', A + 'whoosh.wav']; fl.append(f'[{n}:a]adelay={d}|{d}[a{n}]'); lab.append(f'[a{n}]'); n += 1
    amb = 'amb_night.mp3' if (s['tod'] in NIGHT or s['kind'] == 'rooftop') else 'amb_birds.mp3'
    dur = s['b'] - s['a'] + .5; d = int(max(0, s['a'] - .25) * 1000)
    ins += ['-stream_loop', '-1', '-i', A + amb]
    fl.append(f'[{n}:a]atrim=0:{dur:.2f},asetpts=PTS-STARTPTS,aresample=48000,aformat=channel_layouts=stereo,afade=t=in:d=0.3,afade=t=out:st={dur-0.4:.2f}:d=0.4,volume=0.16,adelay={d}|{d}[a{n}]'); lab.append(f'[a{n}]'); n += 1
for t in tl['lanterns']:
    d = int(max(0, t - .15) * 1000); ins += ['-i', A + 'glow.wav']; fl.append(f'[{n}:a]adelay={d}|{d}[a{n}]'); lab.append(f'[a{n}]'); n += 1
fl.append(''.join(lab) + f'amix=inputs={len(lab)}:normalize=0,apad,atrim=0:{total:.2f},afade=t=out:st={total-0.6:.2f}:d=0.6,loudnorm=I=-14:TP=-1.5:LRA=11[out]')
subprocess.run(['ffmpeg', '-v', 'error', '-y', *ins, '-filter_complex', ';'.join(fl), '-map', '[out]', '-ar', '48000', '-c:a', 'pcm_s16le', out], check=True)
print('mixed', out, round(total, 2))
