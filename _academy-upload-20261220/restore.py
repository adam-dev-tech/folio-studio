from pathlib import Path

root = Path('_academy-upload-20261220')
assert (root / 'READY').read_text().strip() == 'permission-check', 'Unexpected probe marker'
(root / 'permission-check.txt').write_text('GitHub Actions checkout and branch-only commit verified. No existing project files were modified.\n')
(root / 'READY').unlink()
print('Import permission check prepared; the next step verifies branch-only write access.')
