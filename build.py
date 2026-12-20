from pathlib import Path as P
import base64,subprocess
subprocess.run(['cargo','build','--lib','--release','--target','wasm32-unknown-unknown','--offline'],check=True)
def encode(p):return base64.b64encode(P(p).read_bytes()).decode()
pdf='node_modules/pdfjs-dist/build/pdf'
js=(P('app.js').read_text()+'\n'+P('tools.js').read_text()).replace('RUST_BYTES',encode('target/wasm32-unknown-unknown/release/folio.wasm')).replace('PDF_BYTES',encode(pdf+'.min.mjs')).replace('WORKER_BYTES',encode(pdf+'.worker.min.mjs'))
html=P('index.html').read_text().replace('STATS_LIB',P('node_modules/jstat/dist/jstat.min.js').read_text()).replace('FFLATE_LIB',P('node_modules/fflate/umd/index.js').read_text()).replace('APP_JS',js)
html += "\n<!-- PDF.js (Mozilla Foundation) and fflate license notices\n" + "\n".join(P("node_modules/"+pkg+"/LICENSE").read_text() for pkg in ["pdfjs-dist","fflate"])+"\n-->"
P('Folio-Studio.html').write_text(html)
