use std::{
    cell::RefCell,
    collections::{BTreeMap, BTreeSet},
};
thread_local! {static BUF:RefCell<Vec<u8>>=RefCell::new(Vec::new());}
#[no_mangle]
pub extern "C" fn reserve(n: usize) -> *mut u8 {
    BUF.with(|b| {
        let mut v = b.borrow_mut();
        v.resize(n, 0);
        v.as_mut_ptr()
    })
}
#[no_mangle]
pub extern "C" fn size() -> usize {
    BUF.with(|b| b.borrow().len())
}
#[no_mangle]
pub extern "C" fn run(mode: u32) -> *const u8 {
    BUF.with(|b| {
        let mut v = b.borrow_mut();
        let s = std::str::from_utf8(&v).unwrap_or("");
        let result = if mode == 0 {
            rank(s)
        } else if mode == 5 {
            truth_table(s)
        } else {
            stats(s, mode)
        };
        *v = result.into_bytes();
        v.as_ptr()
    })
}
fn words(s: &str) -> impl Iterator<Item = String> + '_ {
    let stop=" the and are this with from for using have has was were been that they these those but into not you your our their its more can will may also which than all how what who why when where does about between there each both some such results study research dan yang untuk dari dengan pada dalam ini adalah atau sebagai dari itu في من عن هذا على إلى التي عند بين هذه كان ";
    s.split(|c: char| !c.is_alphanumeric())
        .filter(|w| w.len() >= 3 && w.len() < 80 && w.chars().any(char::is_alphabetic))
        .map(str::to_lowercase)
        .filter(move |w| !stop.contains(&format!(" {w} ")))
}
// First line is the optional query. Subsequent lines correspond to browser segment indices.
fn rank(input: &str) -> String {
    let mut it = input.split('\n');
    let q = it.next().unwrap_or("");
    let query: BTreeSet<_> = words(q).collect();
    let mut count = BTreeMap::new();
    let mut lines = vec![];
    for line in it {
        let mut set = BTreeSet::new();
        for w in words(line) {
            *count.entry(w.clone()).or_insert(0usize) += 1;
            set.insert(w);
        }
        lines.push(set);
    }
    let mut top: Vec<_> = count.iter().collect();
    top.sort_by_key(|(_, n)| std::cmp::Reverse(**n));
    let keys = top
        .iter()
        .take(30)
        .map(|(w, n)| format!("{w}\t{n}"))
        .collect::<Vec<_>>()
        .join("\n");
    let mut scores = vec![];
    for (i, line) in lines.iter().enumerate() {
        let n = line.len();
        if n == 0 {
            continue;
        }
        let score = if q.is_empty() {
            line.iter().map(|w| (count[w] as f64).ln_1p()).sum::<f64>()
                / (n as f64 + 3.).sqrt()
                / (1. + (n as f64 / 40.).powi(2))
        } else {
            line.intersection(&query).count() as f64 / (1. + n as f64 / 100.)
        };
        if score > 0. {
            scores.push((i, score))
        }
    }
    scores.sort_by(|a, b| b.1.total_cmp(&a.1));
    format!(
        "{}\n\n{}",
        keys,
        scores
            .iter()
            .take(80)
            .map(|p| p.0.to_string())
            .collect::<Vec<_>>()
            .join(",")
    )
}
fn mean(a: &[f64]) -> f64 {
    a.iter().sum::<f64>() / a.len() as f64
}
fn cov(a: &[f64], b: &[f64]) -> f64 {
    let (x, y) = (mean(a), mean(b));
    a.iter().zip(b).map(|(u, v)| (u - x) * (v - y)).sum::<f64>() / (a.len() as f64 - 1.)
}
fn stats(input: &str, mode: u32) -> String {
    let rows: Vec<Vec<f64>> = input
        .lines()
        .map(|l| {
            l.split('\t')
                .filter_map(|s| s.parse::<f64>().ok())
                .collect()
        })
        .collect();
    if rows.len() < 2 || rows.iter().any(|r| r.len() < 2 || r.len() != rows[0].len()) {
        return "At least two complete numeric rows required.".into();
    }
    let cols: Vec<Vec<f64>> = (0..rows[0].len())
        .map(|i| rows.iter().map(|r| r[i]).collect())
        .collect();
    let (x, y) = (&cols[0], &cols[1]);
    let n = x.len();
    let k = cols.len() as f64;
    let (v, w, c) = (cov(x, x), cov(y, y), cov(x, y));
    let r = c / (v * w).sqrt();
    let slope = c / v;
    let total: Vec<_> = rows.iter().map(|r| r.iter().sum()).collect();
    let alpha =
        k / (k - 1.) * (1. - cols.iter().map(|a| cov(a, a)).sum::<f64>() / cov(&total, &total));
    let mut out = format!("Complete rows  {n}\n");
    for (i, a) in cols.iter().enumerate() {
        let mut b = a.clone();
        b.sort_by(f64::total_cmp);
        let med = (b[(n - 1) / 2] + b[n / 2]) / 2.;
        out += &format!(
            "{}   Mean {:.4}    Median {:.4}    SD {:.4}    Range {:.4} to {:.4}\n",
            i + 1,
            mean(a),
            med,
            cov(a, a).sqrt(),
            b[0],
            b[n - 1]
        );
    }
    let d: Vec<_> = x.iter().zip(y).map(|(a, b)| b - a).collect();
    out+=&format!("\nFirst two columns (X, Y)\nPearson r  {r:.4}    R²  {:.4}\nOLS  Y = {:.4} + ({slope:.4}) X\nPaired t (Y − X)  {:.4}    df {}\n\nCronbach’s α across all selected items  {alpha:.4}",r*r,mean(y)-slope*mean(x),mean(&d)/(cov(&d,&d)/n as f64).sqrt(),n-1);
    if x.iter().chain(y).all(|a| (0.0..=1.0).contains(a)) {
        let overlap = x.iter().zip(y).map(|(a, b)| a.min(*b)).sum::<f64>();
        out += &format!(
            "\nFuzzy set X sufficient for Y • consistency {:.4}    coverage {:.4}",
            overlap / x.iter().sum::<f64>(),
            overlap / y.iter().sum::<f64>()
        );
    }

    match mode {
        2 => {
            out = format!("Pearson correlations • {n} complete rows\n");
            for i in 0..cols.len() {
                for j in i + 1..cols.len() {
                    let (a, b) = (&cols[i], &cols[j]);
                    let r = cov(a, b) / (cov(a, a) * cov(b, b)).sqrt();
                    out += &format!("{} ↔ {}    {r:.4}\n", i + 1, j + 1);
                }
            }
        }
        3 => {
            out =
                format!("Sensitivity of the X slope • {n} complete rows\nUnadjusted  {slope:.5}\n");
            for (i, z) in cols.iter().enumerate().skip(2) {
                let zz = cov(z, z);
                let xz = cov(x, z);
                let den = v * zz - xz * xz;
                if den <= 1e-12 * v * zz {
                    out += &format!("Control {}  singular\n", i + 1)
                } else {
                    out += &format!(
                        "Control {}  {:.5}\n",
                        i + 1,
                        (c * zz - xz * cov(y, z)) / den
                    )
                }
            }
        }
        4 => {
            out = format!(
                "Market-adjusted event window • {n} periods\nPeriod     AAR          CAAR\n"
            );
            let mut caar = 0.;
            for i in 0..n {
                let aar = cols.iter().skip(1).map(|a| a[i] - x[i]).sum::<f64>() / (k - 1.);
                caar += aar;
                if i < 200 {
                    out += &format!("{}      {aar:.6}      {caar:.6}\n", i + 1)
                }
            }
            out += &format!("\nEntire window CAAR  {caar:.6}\n");
            for (i, a) in cols.iter().enumerate().skip(1) {
                out += &format!(
                    "Column {} CAR  {:.6}\n",
                    i + 1,
                    a.iter().zip(x).map(|(u, b)| u - b).sum::<f64>()
                )
            }
        }
        _ => {}
    }
    out.replace("NaN", "undefined")
        .replace("-inf", "undefined")
        .replace("inf", "undefined")
}
#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn retrieval() {
        assert!(rank("energy\neducation\nsolar energy").ends_with("\n\n1"));
        assert!(rank("absent\nsolar").ends_with("\n\n"))
    }
    #[test]
    fn regression() {
        let s = stats("1\t2\n2\t4\n3\t6", 1);
        assert!(s.contains("2.0000) X") && s.contains("0.8889"))
    }
    #[test]
    fn sets() {
        assert!(stats("0\t1\n1\t1", 1).contains("coverage 0.5000"))
    }
    #[test]
    fn zero() {
        assert!(stats("1\t1\n1\t1", 1).contains("undefined"))
    }
}

#[test]
fn extra_models() {
    assert!(stats("0\t1\t2\n1\t3\t0\n2\t5\t2", 3).contains("Control 3  2.00000"));
    assert!(stats("0\t1\t2\n1\t3\t0", 4).contains("CAAR  2.000000"));
    assert!(stats("1\t3\n2\t2\n3\t1", 2).contains("-1.0000"))
}

// Last column is the outcome. Conditions and outcome must be calibrated before use.
fn truth_table(input: &str) -> String {
    let rows: Vec<Vec<f64>> = input
        .lines()
        .map(|l| {
            l.split('\t')
                .map(|s| s.parse().unwrap_or(f64::NAN))
                .collect()
        })
        .collect();
    if rows.is_empty() {
        return "No cases".into();
    }
    let k = rows[0].len() - 1;
    if !(1..=6).contains(&k)
        || rows
            .iter()
            .any(|r| r.len() != k + 1 || r.iter().any(|x| !(0.0..=1.0).contains(x)))
    {
        return "Select 1–6 conditions then one outcome. All memberships must be between 0 and 1."
            .into();
    }
    let y = rows.iter().map(|r| r[k]).sum::<f64>();
    let mut result = String::from("Pattern    Cases    Consistency    Coverage    PRI\n");
    for m in 0..1 << k {
        let mut count = 0;
        let (mut total, mut overlap, mut both) = (0., 0., 0.);
        for r in &rows {
            let mem = (0..k)
                .map(|i| {
                    if m & (1 << (k - i - 1)) != 0 {
                        r[i]
                    } else {
                        1. - r[i]
                    }
                })
                .fold(1., f64::min);
            count += usize::from(mem > 0.5);
            total += mem;
            overlap += mem.min(r[k]);
            both += mem.min(r[k]).min(1. - r[k]);
        }
        let ratio = |a: f64, b: f64| {
            if b > 1e-12 {
                format!("{:.4}", a / b)
            } else {
                "—".into()
            }
        };
        result += &format!(
            "{m:0k$b}          {count}          {}          {}          {}\n",
            ratio(overlap, total),
            ratio(overlap, y),
            ratio(overlap - both, total - both)
        );
    }
    result
}
#[test]
fn truth() {
    assert!(truth_table("1\t0\t1\n0\t0\t0").contains("10          1          1.0000"));
    assert!(truth_table("2\t1").contains("Select"))
}
