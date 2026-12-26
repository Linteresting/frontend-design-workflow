"""Dependency-free checks for this package's deliberately small metadata subset."""
from pathlib import Path
import re
import json
import sys

root = Path(__file__).resolve().parents[1]
skill = root / 'skills' / 'frontend-design-workflow'
entry = skill / 'SKILL.md'

def require(ok, label):
    if not ok:
        raise SystemExit(label)

text = entry.read_text()
prefix, meta, body = text.split('---', 2)
require(not prefix and f'name: {skill.name}\n' in meta, 'Folder/name mismatch')
desc = re.search(r'^description: (.+)$', meta, re.M)
require(desc and len(desc[1]) <= 1024, 'Bad description')
require('license: MIT' in meta, 'Missing license')
require((skill / 'LICENSE.txt').read_bytes() == (root / 'LICENSE').read_bytes(), 'License drift')
require('$' + skill.name in (skill / 'agents/openai.yaml').read_text(), 'Invocation missing')
for file in [*root.glob('README*.md'), *root.glob('docs/*.md'), *root.glob('evals/*.md'), *skill.rglob('*.md')]:
    contents = file.read_text()
    for ref in re.findall(r'\]\(([^)]+)\)', contents):
        if ref.startswith('https://'):
            continue
        base = skill if skill in file.parents else root
        target = (file.parent / ref.split('#')[0]).resolve()
        require(target.is_relative_to(base) and target.exists(), f'Broken path in {file}: {ref}')

for file in skill.rglob('*'):
    if '__pycache__' in file.parts:
        continue
    require(not file.is_symlink(), f'Unexpected link {file}')
    if file.is_file():
        require(file.suffix in {'.md','.yaml','.txt','.py','.cjs','.json','.jsonl'}, f'Unexpected payload {file}')
        require('[TODO' not in file.read_text(), f'Scaffold in {file}')

scripts = {p.name for p in (skill/'scripts').iterdir() if p.is_file()}
require(scripts == {'casebook.py','board.py','probe.cjs'}, 'Unexpected script bundle')
for py in (skill / 'scripts').glob('*.py'):
    compile(py.read_text(), str(py), 'exec')
manifest=json.loads((skill/'assets/board.example.json').read_text())
require(len({c.get('structure') for c in manifest['cards'] if c['kind']=='option'})>=2,'Missing directional example')
require(len(re.findall(r'^## [0-9]+[.]', (skill/'references/patterns.md').read_text(), re.M)) == 11, 'Check the surface index')
sys.path.insert(0, str(root / 'evals'))
from freeze import hashes
require(hashes()==json.loads((root / 'evals/inputs.json').read_text()),'Benchmark inputs drifted')
print('OK: metadata, license, package boundaries, documentation links, frozen inputs')
