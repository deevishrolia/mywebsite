"""Encode the actual dashboard render states into portable GIF walkthroughs."""
from pathlib import Path
import json
from PIL import Image
root=Path(__file__).resolve().parents[1]/'assets/images/dashboards'
for page in json.loads((root/'manifest.json').read_text()):
    frames=[Image.open(root/f'{page}-{i}.png').convert('RGB') for i in range(4)]
    frames[0].save(root/f'{page}.gif',save_all=True,append_images=frames[1:],duration=[1600,1600,1800,2500],loop=0,optimize=True,disposal=2)
    with Image.open(root/f'{page}.gif') as gif:
        assert gif.n_frames==4 and gif.size==(1200,790)
    print(page, '4 frames; 7.5 second loop;', (root/f'{page}.gif').stat().st_size, 'bytes')
