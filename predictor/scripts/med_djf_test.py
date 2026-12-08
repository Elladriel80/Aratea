# Il a tourné sur une machine locale avec les fichiers CDS bruts non versionnés.
"""Aratea - MED winter (DJF) test, 2026-12-07.
Hypothesis from MED_ROBUSTNESS (2026-11-24): ECMWF SEAS5 issued 1 Dec predicts a dry MED winter (BSS 0.54, N=24, 1994-2017).
Here: per-member ECMWF system 51 (CDS seasonal-monthly-single-levels, monthly_mean), MED box [45,-10,30,40],
inits 1 Nov and 1 Dec, init years 1981-2025. Truth: CHIRPS v2 MED (repo chirps_monthly.csv + 2025-2026 extension, same box).
Same rules as med_robustness.py: season = mean of 3 monthly totals; dry event = CHIRPS DJF below leave-one-out mean of all CHIRPS DJF;
0/1 forecast = ensemble-mean DJF below threshold; BSS vs leave-one-out base rate (repo skill_block). New: member-fraction probabilities.
Out-of-sample: forecast threshold frozen on the 1994-2017 hindcast (the years that produced the hypothesis)."""
import calendar, csv, json, glob
from pathlib import Path
import numpy as np, xarray as xr

ROOT = Path('/workspace/cds-test/c3s-monthly')
RAW = ROOT / 'raw_djf'
CHIRPS_CSV = Path('/workspace/aratea-c3s-score/predictor/data/truth/chirps/chirps_monthly.csv')
CHIRPS_EXT = ROOT / 'chirps_djf' / 'chirps_med_monthly_2024_2026.csv'
OLD_CSV = ROOT / 'c3s_tp_monthly.csv'
rng = np.random.default_rng(20261207)
NBOOT = 5000; NPERM = 5000
TRAIN = range(1994, 2018)      # DJF season years used on 24 Nov
FUTURE = range(2018, 2027)     # inits Dec 2017 - Dec 2025 (real-time forecasts)
PAST = range(1982, 1994)       # inits Dec 1981 - Dec 1992 (extended hindcast, never looked at)

# ---------- forecasts: per member DJF mean of monthly totals (mm) ----------
def target_ym(iy, im, lead):
    m = im + lead - 1; return iy + (m - 1) // 12, (m - 1) % 12 + 1

members = {}   # (init_month, season_year) -> array of member DJF means
for f in sorted(RAW.glob('ecmwf51_med_nov_dec_*.nc')):
    ds = xr.open_dataset(f); da = ds['tprate']
    assert da.attrs.get('units') == 'm s**-1'
    for t in ds['forecast_reference_time'].values:
        t = np.datetime64(t, 'M'); iy, im = int(str(t)[:4]), int(str(t)[5:7])
        leads = (1, 2, 3) if im == 12 else (2, 3, 4)
        sy = iy + 1
        per = []
        for L in leads:
            ty, tm = target_ym(iy, im, L)
            assert tm in (12, 1, 2)
            slab = da.sel(forecast_reference_time=np.datetime64(f'{iy}-{im:02d}-01'), forecastMonth=L).values  # number, lat, lon
            sec = calendar.monthrange(ty, tm)[1] * 86400
            per.append(np.nanmean(slab, axis=(1, 2)) * sec * 1000.0)   # per member regional mean (unweighted, like aggregate.py)
        per = np.array(per)                 # 3 x members
        ok = np.isfinite(per).all(axis=0)
        members[(im, sy)] = per[:, ok].mean(axis=0)
    ds.close()

# check against the 24 Nov CSV (ensemble mean of all members and cells)
old = {}
for r in csv.DictReader(open(OLD_CSV)):
    if r['origin'] == 'ecmwf' and r['system'] == '51' and r['region'] == 'MED' and r['init_month'] in ('11', '12'):
        old[(int(r['init_month']), int(r['year']), int(r['lead_month']))] = float(r['tp_mean_mm'])
chk = []
for (im, sy), m in members.items():
    iy = sy - 1; leads = (1, 2, 3) if im == 12 else (2, 3, 4)
    if all((im, iy, L) in old for L in leads):
        chk.append(abs(np.mean([old[(im, iy, L)] for L in leads]) - m.mean()))
check_old_csv = {'n_compared': len(chk), 'max_abs_diff_mm': round(float(max(chk)), 4) if chk else None}

# ---------- truth: CHIRPS MED DJF ----------
mon = {}
for r in csv.DictReader(open(CHIRPS_CSV)):
    if r['region'] == 'med': mon[(int(r['year']), int(r['month']))] = float(r['tp_mean_mm'])
repo_last = max(mon)
ext_check = []
for r in csv.DictReader(open(CHIRPS_EXT)):
    k = (int(r['year']), int(r['month'])); v = float(r['tp_mean_mm'])
    if k in mon: ext_check.append(abs(mon[k] - v))
    else: mon[k] = v
def djf_truth(maxyear):
    out = {}
    for sy in range(1982, maxyear + 1):
        ks = [(sy - 1, 12), (sy, 1), (sy, 2)]
        if all(k in mon for k in ks): out[sy] = float(np.mean([mon[k] for k in ks]))
    return out
truth_all = djf_truth(2026)
def loo_events(tr):
    ys = sorted(tr); v = np.array([tr[y] for y in ys])
    return {y: bool(tr[y] < (v.sum() - tr[y]) / (len(v) - 1)) for y in ys}
event = loo_events(truth_all)

# ---------- scoring helpers ----------
def bss_raw(ev, p):
    ev = np.asarray(ev, float); p = np.asarray(p, float); n = len(ev)
    if n < 2: return np.nan
    cl = (ev.sum() - ev) / (n - 1); bc = np.mean((cl - ev) ** 2)
    return np.nan if bc == 0 else 1 - np.mean((p - ev) ** 2) / bc
def bss_fixed(ev, p, rate):
    ev = np.asarray(ev, float); p = np.asarray(p, float)
    bc = np.mean((rate - ev) ** 2); return 1 - np.mean((p - ev) ** 2) / bc
def summarize(ys, p, ev, fixed_rate=None, label=''):
    ys = np.asarray(ys); p = np.asarray(p, float); ev = np.asarray(ev, float); n = len(ev)
    res = {'slice': label, 'n': n, 'years': [int(y) for y in ys], 'base_rate': round(float(ev.mean()), 3)}
    b = bss_raw(ev, p); res['bss'] = None if np.isnan(b) else round(float(b), 4)
    if fixed_rate is not None:
        res['bss_vs_train_rate'] = round(float(bss_fixed(ev, p, fixed_rate)), 4); res['train_rate'] = round(fixed_rate, 3)
    res['brier_fc'] = round(float(np.mean((p - ev) ** 2)), 4)
    hard = p >= 0.5
    res['hit_rate_pct'] = round(100 * float(np.mean(hard == (ev == 1))), 1)
    res['event_rate_when_fc_dry'] = round(float(ev[hard].mean()), 3) if hard.any() else None
    res['event_rate_when_fc_not_dry'] = round(float(ev[~hard].mean()), 3) if (~hard).any() else None
    if n >= 5:
        boots = []
        for _ in range(NBOOT):
            ii = rng.integers(0, n, n); v = bss_raw(ev[ii], p[ii])
            if not np.isnan(v): boots.append(v)
        boots = np.array(boots)
        res['ci95'] = [round(float(np.quantile(boots, .025)), 4), round(float(np.quantile(boots, .975)), 4)]
        res['p_boot_bss_le_0'] = round(float(np.mean(boots <= 0)), 3)
        loyo = [bss_raw(np.delete(ev, i), np.delete(p, i)) for i in range(n)]
        res['loyo_min_max'] = [round(float(np.nanmin(loyo)), 4), round(float(np.nanmax(loyo)), 4)]
        perm = np.array([bss_raw(ev, rng.permutation(p)) for _ in range(NPERM)])
        res['p_perm'] = round(float((np.sum(perm >= b) + 1) / (len(perm) + 1)), 4)
    res['gate_n_ge_10_and_bss_gt_0.05'] = bool(n >= 10 and res['bss'] is not None and res['bss'] > 0.05)
    res['rows'] = [{'year': int(y), 'p': round(float(pp), 3), 'dry': bool(e)} for y, pp, e in zip(ys, p, ev)]
    return res

def forecasts(im, years, mode):
    """mode 'loo': thresholds leave-one-out over `years` (24 Nov rule).
       mode 'frozen': threshold = mean of 1994-2017 hindcast ensemble-mean seasons (no peeking)."""
    ys = [y for y in years if (im, y) in members and y in event]
    em = np.array([members[(im, y)].mean() for y in ys])
    train = np.array([members[(im, y)].mean() for y in TRAIN if (im, y) in members])
    p01, pfr = [], []
    for i, y in enumerate(ys):
        thr = (em.sum() - em[i]) / (len(em) - 1) if mode == 'loo' else train.mean()
        p01.append(1.0 if em[i] < thr else 0.0)
        pfr.append(float(np.mean(members[(im, y)] < thr)))
    return ys, np.array(p01), np.array(pfr), [len(members[(im, y)]) for y in ys]

out = {'meta': {'date': '2026-12-07', 'region': 'MED box [45,-10,30,40] (forecast 1 deg, 750 cells) / CHIRPS same box 0.05 deg',
    'dataset': 'CDS seasonal-monthly-single-levels, ecmwf system 51, total_precipitation, monthly_mean (per member)',
    'inits': '1 Nov (leads 2-4) and 1 Dec (leads 1-3), init years 1981-2025',
    'event': 'CHIRPS DJF mean of 3 monthly totals below leave-one-out mean of all DJF 1982-2026',
    'forecast_01': 'ensemble-mean DJF below threshold', 'forecast_prob': 'fraction of members below the same threshold',
    'reference': 'leave-one-out base rate of the scored seasons (repo skill_block); also vs 1994-2017 event rate',
    'bootstrap': f'{NBOOT} resamples of winters', 'permutation': f'{NPERM} shuffles', 'gate': 'N>=10 and BSS>0.05, CI and out-of-sample positive',
    'check_vs_24nov_csv': check_old_csv, 'chirps_repo_last_month': list(repo_last),
    'chirps_extension_max_abs_diff_on_2024': round(float(max(ext_check)), 6) if ext_check else None},
    'downloaded': {}, 'truth': {str(y): {'djf_mm': round(v, 2), 'dry': event[y]} for y, v in truth_all.items()}, 'slices': []}
for im in (11, 12):
    ys = sorted(y for (m, y) in members if m == im)
    out['downloaded']['init_%02d' % im] = {'season_years': [ys[0], ys[-1]], 'n_winters': len(ys),
        'members_by_winter': {str(y): int(len(members[(im, y)])) for y in ys}}

train_rate = float(np.mean([event[y] for y in TRAIN]))
def add(label, im, years, mode, kind):
    ys, p01, pfr, nm = forecasts(im, years, mode)
    p = p01 if kind == '01' else pfr
    ev = [event[y] for y in ys]
    s = summarize(ys, p, ev, fixed_rate=train_rate if mode == 'frozen' else None, label=label)
    s.update({'init': '1 dec' if im == 12 else '1 nov', 'threshold': mode, 'forecast': kind}); out['slices'].append(s); return s

# reproduce 24 Nov (truth up to DJF 2024 only, ensemble mean, LOO)
t24 = djf_truth(2024); ev24 = loo_events(t24)
ys = [y for y in TRAIN]; em = np.array([members[(12, y)].mean() for y in ys])
p = [1.0 if em[i] < (em.sum() - em[i]) / (len(em) - 1) else 0.0 for i in range(len(ys))]
out['reproduce_24nov'] = {'bss_1dec_djf_1994_2017': round(float(bss_raw([ev24[y] for y in ys], p)), 4), 'expected': 0.5408}

for im in (12, 11):
    for kind in ('01', 'prob'):
        add('1994-2017 (annees du 24 nov), seuil LOO', im, TRAIN, 'loo', kind)
        add('2018-2026 hors echantillon (vraies previsions), seuil fige', im, FUTURE, 'frozen', kind)
        add('1982-1993 hors echantillon (passe jamais vu), seuil fige', im, PAST, 'frozen', kind)
        add('hors echantillon total 1982-1993 + 2018-2026, seuil fige', im, list(PAST) + list(FUTURE), 'frozen', kind)
        add('2018-2026, seuil LOO (meme regle que le 24 nov)', im, FUTURE, 'loo', kind)
        add('tout 1982-2026, seuil LOO', im, range(1982, 2027), 'loo', kind)

json.dump(out, open(ROOT / 'MED_DJF_TEST.json', 'w'), indent=1, ensure_ascii=False)
print(json.dumps({k: out['meta'][k] for k in ('check_vs_24nov_csv', 'chirps_extension_max_abs_diff_on_2024')}), out['reproduce_24nov'])
print(json.dumps(out['downloaded'])[:600])
for s in out['slices']:
    print(f"{s['init']:5} {s['forecast']:4} {s['slice'][:58]:58} N={s['n']:2} BSS={s['bss']} vsTrain={s.get('bss_vs_train_rate')} CI={s.get('ci95')} LOYO={s.get('loyo_min_max')} pperm={s.get('p_perm')} hit={s['hit_rate_pct']} dry|fc={s['event_rate_when_fc_dry']} dry|nofc={s['event_rate_when_fc_not_dry']}")
