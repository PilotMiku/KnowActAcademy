"""Regenerate compact waveform previews from the locally hosted recordings."""
import json
import os
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import subprocess

ROOT = Path(__file__).resolve().parents[1] / 'dist'


def waveform(path):
    # Resample to mono 8-bit PCM and retain the RMS amplitude of each bin.
    pcm = subprocess.check_output([
        os.environ.get('FFMPEG', 'ffmpeg'), '-v', 'error', '-i', str(path),
        '-vn', '-ac', '1', '-ar', '4000', '-f', 'u8', '-'
    ])[::32]
    bins = [pcm[len(pcm)*i//96:len(pcm)*(i+1)//96] for i in range(96)]
    levels = [(sum((x-128)**2 for x in block)/max(1,len(block)))**0.5 for block in bins]
    return "./" + path.relative_to(ROOT).as_posix(), [max(2, round(28*v/max(max(levels),1))) for v in levels]


if __name__ == '__main__':
    files = sorted(p for folder in ('cet-papers', 'cet-content')
                   for p in (ROOT/folder).rglob('*') if p.suffix in ('.mp3','.m4a'))
    with ThreadPoolExecutor(4) as pool:
        data = dict(pool.map(waveform, files))
    (ROOT/'data/cet-waveforms.json').write_text(json.dumps(data, separators=(',',':'))+'\n')
