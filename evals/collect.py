"""Freeze outputs from trusted local runs. Never execute downloaded pages here."""
import argparse, hashlib, json, os, pathlib, shutil, subprocess, time
from freeze import CASES, inputs, hashes, ROOT

def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()

def collect(src,dest):
    frozen = json.loads((ROOT/'inputs.json').read_text())
    if frozen != hashes():
        raise ValueError("Input definitions changed")
    dest.mkdir(parents=True, exist_ok=False)
    rows = {}
    for name in CASES:
        case=src/name
        row=rows[name]={'input':frozen[name]}
        try:
            files=inputs(name)
            if any((case/file).is_symlink() or (case/file).read_text()!=content
                   for file,content in files.items()):
                raise ValueError('Changed input')
            html=case/'index.html'
            if html.is_symlink() or not html.is_file():
                raise ValueError('Missing or symlinked output')
            # Rebuild only from frozen inputs and the single permitted deliverable.
            work=dest/name
            work.mkdir()
            for file,content in files.items():
                (work/file).write_text(content)
            shutil.copyfile(html,work/'index.html')
            started=time.monotonic()
            result=subprocess.run(['node','preview.cjs'],cwd=work,capture_output=True,
                                  text=True,timeout=35,check=True)
            row['captureSeconds']=round(time.monotonic()-started,2)
            row['viewports']=[json.loads(line) for line in result.stdout.splitlines()]
            row['sha256']={f:digest(work/f) for f in ['index.html','390.png','1280.png']}
            row['status']='captured' if all(not v['errors'] and v['overflow']==0
                for v in row['viewports']) and len(row['viewports'])==2 else 'inspect'
        except (OSError, subprocess.SubprocessError, ValueError) as exc:
            row.update(status='failed',reason=str(exc))
    (dest/'results.json').write_text(json.dumps(rows,ensure_ascii=False,indent=2)+'\n')
    print({name:row['status'] for name,row in rows.items()})
    if any(row['status']=='failed' for row in rows.values()):
        raise SystemExit(1)

if __name__=='__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('source',type=pathlib.Path)
    parser.add_argument('destination',type=pathlib.Path)
    a=parser.parse_args()
    collect(a.source,a.destination)
