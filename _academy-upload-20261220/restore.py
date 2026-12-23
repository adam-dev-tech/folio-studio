"""Restore the original Academy package into an isolated repository folder."""
from pathlib import Path
import hashlib
import io
import json
import lzma
import os
import shutil
import tarfile

ARCHIVE_SHA256 = '08b58122ce1442c87c8702a717b17b67f8e2521819282ac266113a596f72fc4a'
ROOT = Path(__file__).resolve().parent
if ROOT.name != '_academy-upload-20261220':
    raise RuntimeError('Unexpected staging directory')
if os.environ.get('GITHUB_REPOSITORY', 'adam-dev-tech/folio-studio') != 'adam-dev-tech/folio-studio':
    raise RuntimeError('Unexpected repository')
if os.environ.get('GITHUB_REF_NAME', 'upload-young-researcher-academy') != 'upload-young-researcher-academy':
    raise RuntimeError('Only the isolated upload branch may be changed')
if (ROOT / 'READY').read_text().strip() != ARCHIVE_SHA256:
    raise RuntimeError('Unexpected transfer marker')
manifest = json.loads((ROOT / 'manifest.json').read_text())
if len(manifest) != 17:
    raise RuntimeError('Expected exactly 17 files')
packed = b''.join((ROOT / 'parts' / f'{i:03}.bin').read_bytes() for i in range(22))
if len(packed) != 175188 or hashlib.sha256(packed).hexdigest() != ARCHIVE_SHA256:
    raise RuntimeError('Archive checksum mismatch')
raw = lzma.decompress(packed, memlimit=536870912)
if len(raw) != 1648640:
    raise RuntimeError('Unexpected uncompressed archive length')
files = {}
with tarfile.open(fileobj=io.BytesIO(raw), mode='r:') as archive:
    members = archive.getmembers()
    if len(members) != 17 or {m.name for m in members} != set(manifest):
        raise RuntimeError('Archive file inventory mismatch')
    for member in members:
        if not member.isfile() or Path(member.name).name != member.name:
            raise RuntimeError('Only regular root-level files are permitted')
        data = archive.extractfile(member).read()
        expected = manifest[member.name]
        if len(data) != expected['size'] or hashlib.sha256(data).hexdigest() != expected['sha256']:
            raise RuntimeError(f'File checksum mismatch: {member.name}')
        git_sha = hashlib.sha1(f'blob {len(data)}\0'.encode() + data).hexdigest()
        if git_sha != expected['git_sha']:
            raise RuntimeError(f'Git object checksum mismatch: {member.name}')
        files[member.name] = data

destination = ROOT.parent / 'young-researcher-academy'
if destination.is_symlink():
    raise RuntimeError('Destination must not be a symlink')
destination.mkdir(exist_ok=True)
for existing in destination.iterdir():
    if existing.is_symlink() or not existing.is_file():
        raise RuntimeError(f'Unexpected destination entry: {existing.name}')
    if existing.name == 'UPLOAD-IN-PROGRESS.md':
        data = existing.read_bytes()
        if hashlib.sha1(f'blob {len(data)}\0'.encode() + data).hexdigest() != 'e01f76075c537563a248b8362d13c5c30de901f4':
            raise RuntimeError('Upload marker was changed; refusing to delete it')
    elif existing.name not in files or existing.read_bytes() != files[existing.name]:
        raise RuntimeError(f'Refusing to overwrite an existing file: {existing.name}')
for name, data in files.items():
    (destination / name).write_bytes(data)
for name, expected in manifest.items():
    data = (destination / name).read_bytes()
    if len(data) != expected['size'] or hashlib.sha256(data).hexdigest() != expected['sha256']:
        raise RuntimeError(f'Read-back verification failed: {name}')
    print(f"VERIFIED {name} {len(data)} bytes {expected['git_sha']}")
(destination / 'UPLOAD-IN-PROGRESS.md').unlink(missing_ok=True)
if len(list(destination.iterdir())) != 17:
    raise RuntimeError('Final file count mismatch')
shutil.rmtree(ROOT)
print('SUCCESS: all 17 original files restored and verified; staging removed.')
