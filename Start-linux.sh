#!/bin/sh
set -eu
base=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)
export PATH="$base/bin:$PATH"
export FOLIO_GGUF="${FOLIO_GGUF:-$base/models/small.gguf}"
export FOLIO_WHISPER="${FOLIO_WHISPER:-$base/models/whisper.bin}"
export FOLIO_CHATML=1
exec "$base/folio"
