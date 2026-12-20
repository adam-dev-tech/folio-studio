"""Optional local SEM and SPSS file adapters for the Rust launcher."""
import io, sys, re, json, tempfile
from pathlib import Path
import pandas as pd
op = sys.argv[1]
data = sys.stdin.buffer.read()
if op == "/sem":
    from semopy import Model, calc_stats
    spec, csv = json.loads(data)
    # Restrict input to basic measurement, covariance and regression equations.
    var = r"[A-Za-z][A-Za-z0-9_]*"
    if not spec.strip() or len(spec)>4000 or not all(
        re.fullmatch(rf"{var}\s*(?:=~|~~|~)\s*{var}(?:\s*\+\s*{var})*", line.strip())
        for line in spec.splitlines() if line.strip()):
        raise ValueError("Use simple equations such as F =~ x1 + x2 + x3 or Y ~ F")
    frame = pd.read_csv(io.StringIO(csv), sep="\t" if "\t" in csv.splitlines()[0] else ",")
    model = Model(spec)
    clean = frame[model.vars["observed"]].apply(pd.to_numeric,errors="coerce").dropna()
    fit = model.fit(clean)
    if not fit.success:
        raise ValueError("Convergence failed. Check model identification and data.")
    print("ML fit, complete cases",len(clean),"of",len(frame))
    print(model.inspect(std_est=True).to_string(index=False))
    print(calc_stats(model).T.to_string())
    print("Check degrees of freedom, identification, residual variances and warnings before interpretation.")
else:
    import pyreadstat
    with tempfile.TemporaryDirectory() as folder:
        f=Path(folder)/"dataset.sav"
        if op == "/sav":
            f.write_bytes(data)
            frame,meta = pyreadstat.read_sav(str(f))
            sys.stdout.buffer.write(frame.to_csv(index=False).encode())
        elif op == "/write-sav":
            frame=pd.read_csv(io.BytesIO(data),sep="\t" if b"\t" in data.splitlines()[0] else ",")
            pyreadstat.write_sav(frame,str(f))
            sys.stdout.buffer.write(f.read_bytes())
