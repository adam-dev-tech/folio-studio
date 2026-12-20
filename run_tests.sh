#!/bin/sh
set -eu
cargo test --offline
python smoke.py
python verify.py
if [ -n "${FOLIO_TEST_AUDIO:-}" ]; then python test_desktop.py; fi
