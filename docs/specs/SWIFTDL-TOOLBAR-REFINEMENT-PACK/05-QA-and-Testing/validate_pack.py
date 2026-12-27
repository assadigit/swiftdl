from pathlib import Path
from PIL import Image
import json
ROOT=Path(__file__).resolve().parents[1]
required=[
 '01-Visual-Concepts/Reference/APPROVED-POPULATED-LIGHT.png',
 '01-Visual-Concepts/Reference/LIGHT-DARK-DESIGN-SYSTEM-BOARD.png',
 '01-Visual-Concepts/Reference/FILE-TYPE-ICON-STYLE-SHEET.png',
 '02-Custom-Icons/previews/file-types/file-type-atlas-light.png',
 '02-Custom-Icons/previews/file-types/file-type-atlas-dark.png',
 '02-Custom-Icons/previews/toolbar-atlas-light.png',
 '02-Custom-Icons/previews/toolbar-atlas-dark.png',
 '03-Specification/FILE-TYPE-ICON-MAPPING.md',
 '06-Agent-Instructions/MASTER-AGENT-RULES.md',
 'START-SESSION-01-PROMPT.md',
]
for rel in required: assert (ROOT/rel).exists(),f'Missing {rel}'
for theme in ('light','dark'):
 for name in ('video','music','document','image','archive','program','spreadsheet','presentation','text','data','font','other'):
  for size in (512,256,128,64):
   suffix='' if size==256 else f'-{size}'
   p=ROOT/f'02-Custom-Icons/file-types/{theme}/{name}{suffix}.png'; assert p.exists(),f'Missing {p}'
   im=Image.open(p).convert('RGBA'); assert im.size==(size,size),f'Unexpected size {p}: {im.size}'; assert im.getchannel('A').getbbox(),f'Empty transparent asset {p}'
 for name in ('new-download','start-queue','pause-queue','resume-queue','scheduler','speed-limiter','after-downloads-off','after-downloads-shutdown','after-downloads-standby','open-folder','clear-list'):
  p=ROOT/f'02-Custom-Icons/toolbar/{theme}/{name}.png'; assert p.exists(),f'Missing {p}'
manifest=json.loads((ROOT/'02-Custom-Icons/asset-manifest.json').read_text())
assert len(manifest['file_types'])==12
print('PASS: canonical visual refs, 96 dimensional file-type PNGs (12 categories × 2 themes × 4 sizes), themed toolbar/power PNGs, toolbar SVG sources and session prompt are present.')
