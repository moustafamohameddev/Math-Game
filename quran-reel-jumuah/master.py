#!/usr/bin/env python3
"""Final master: rendered frames + recitation -> platform-ready vertical MP4.
1080x1920, 30 fps, H.264 High (yuv420p, BT.709), AAC 48 kHz, loudness -14 LUFS (TikTok/Reels/Shorts target),
fine film grain, moov atom at the front (fast start). Also writes a cover image."""
import subprocess, json
from pathlib import Path

ROOT = Path(__file__).resolve().parent
B = ROOT / "build"
OUT = ROOT / "output"
OUT.mkdir(exist_ok=True)
AUDIO_SRC = Path("/root/.claude/uploads/87f4abe9-5b89-5cc6-8216-6e8fb0e8b34e/1edfdfad-eza_nodeya.wav")
audio = AUDIO_SRC if AUDIO_SRC.exists() else ROOT / "assets" / "recitation.mp3"   # lossless original when available
video = OUT / "Jumuah_9-11_vertical.mp4"

def run(cmd): print(" ".join(map(str, cmd[:6])), "..."); subprocess.run(cmd, check=True)

run(["ffmpeg", "-hide_banner", "-v", "error", "-y",
     "-framerate", "30", "-i", str(B / "frames" / "f_%05d.jpg"), "-i", str(audio),
     "-filter_complex",
     "[0:v]noise=alls=3:allf=t,format=yuv420p,setsar=1[v];"
     "[1:a]loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000,afade=t=in:st=0:d=0.04[a]",
     "-map", "[v]", "-map", "[a]",
     "-c:v", "libx264", "-preset", "medium", "-crf", "19", "-maxrate", "10M", "-bufsize", "20M", "-profile:v", "high", "-level", "4.2",
     "-pix_fmt", "yuv420p", "-color_primaries", "bt709", "-color_trc", "bt709", "-colorspace", "bt709",
     "-g", "60", "-c:a", "aac", "-b:a", "256k", "-ar", "48000", "-shortest", "-movflags", "+faststart", str(video)])

# cover: the mosque answering the call («فاسعوا إلى ذكر الله»)
run(["ffmpeg", "-hide_banner", "-v", "error", "-y", "-ss", "14.6", "-i", str(video), "-frames:v", "1", "-q:v", "2", str(OUT / "cover.jpg")])

info = json.loads(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration,size:stream=codec_name,width,height,r_frame_rate",
                                  "-of", "json", str(video)], capture_output=True, text=True, check=True).stdout)
loud = subprocess.run(["ffmpeg", "-hide_banner", "-i", str(video), "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True).stderr
summary = [l.strip() for l in loud.splitlines()[-12:] if any(k in l for k in ("I:", "Peak:", "LRA:"))]
print(json.dumps(info, indent=1)); print("\n".join(summary))
