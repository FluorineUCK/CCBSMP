import argparse
from pathlib import Path
root=Path(__file__).resolve().parent
p=argparse.ArgumentParser();p.add_argument('--output',type=Path,required=True);args=p.parse_args()
args.output.parent.mkdir(parents=True,exist_ok=True)
args.output.write_text('\n'.join((root/f).read_text(encoding='utf-8') for f in ['pests-core.js','pests-minecraft.js']),encoding='utf-8')
