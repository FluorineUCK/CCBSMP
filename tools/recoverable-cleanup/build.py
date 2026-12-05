import argparse
from pathlib import Path
p=Path(__file__).resolve().parent
parser=argparse.ArgumentParser()
parser.add_argument('--output',type=Path,default=p/'cleanup.js')
args=parser.parse_args()
args.output.parent.mkdir(parents=True,exist_ok=True)
args.output.write_text((p/'trash-core.js').read_text(encoding='utf-8')+'\n'+(p/'trash-minecraft.js').read_text(encoding='utf-8'),encoding='utf-8')
