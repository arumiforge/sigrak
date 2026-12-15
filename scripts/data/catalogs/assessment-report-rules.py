import json, hashlib, sys, re
from decimal import Decimal, ROUND_HALF_UP
SRC = sys.argv[1]; OUT = sys.argv[2]
raw = open(SRC + '/asesmen-rapor.json', 'rb').read()
sha = hashlib.sha256(raw).hexdigest()
sums = dict(reversed(l.split()) for l in open(SRC + '/SHA256SUMS').read().splitlines() if l.strip())
assert sums['asesmen-rapor.json'] == sha, 'sha mismatch'
manifest_sha = hashlib.sha256(open(SRC + '/manifest.json', 'rb').read()).hexdigest()
assert sums['manifest.json'] == manifest_sha
F = json.loads(raw)
man = json.load(open(SRC + '/manifest.json'))
assert man['version'] == '2026-12-01'

KEYMAP = {
 'profil_lulusan': 'graduate_profile', 'huruf': 'letter', 'skl': 'competencies',
 'skl_pairing_note': 'competency_pairing_note', 'kokurikuler': 'cocurricular',
 'standar_penilaian': 'assessment_standard', 'ekstrakurikuler': 'extracurricular',
 'panduan': 'guide', 'jenis_asesmen': 'assessment_types', 'diagnostik': 'diagnostic',
 'remedial_pengayaan': 'remedial_enrichment', 'kriteria': 'criteria', 'instrumen': 'instruments',
 'teknik': 'techniques', 'teknik_rules': 'technique_rules', 'pengolahan': 'processing',
 'rapor': 'report', 'in_rapor': 'in_report', 'kenaikan_kelas': 'promotion', 'kelulusan': 'graduation',
 'tp': 'scores_per_goal',
}
def ren(o):
    if isinstance(o, dict): return {KEYMAP.get(k, k): ren(v) for k, v in o.items()}
    if isinstance(o, list): return [ren(x) for x in o]
    return o
D = ren(F)
# Rewrite school_decides paths to the renamed keys.
for s in D['school_decides']:
    s['fondasi_path'] = s['path']
    s['path'] = '.'.join(KEYMAP.get(p, p) for p in s['path'].split('.'))
    # path must resolve
    o = D
    for p in s['path'].split('.'): o = o[p]

# Recompute the worked examples (SIGRAK addition).
def half_up(x, nd=0):
    q = Decimal(1).scaleb(-nd)
    return float(Decimal(str(x)).quantize(q, rounding=ROUND_HALF_UP))
def num(s):
    return float(str(s).replace('*', '').replace(',', '.'))
def printed_num(v):
    return None if v is None else num(v)
for w in D['guide']['processing']['worked_examples']:
    k = w['key']
    if k == 'interval_rubrik':
        r = sum(w['scores']) / (len(w['scores']) * w['scale_max']) * 100
        w['recomputed'] = {'result': half_up(r, 2), 'matches_printed': half_up(r, 2) == w['printed_result'],
                           'method': 'sum of scores / (criteria x scale_max) x 100'}
    else:
        for row in w['rows']:
            if k == 'per_tp':
                vals = [num(x) for x in row['scores_per_goal']]
                r = half_up(sum(vals) / len(vals), 2)
                thr = w['threshold']['not_achieved_max']
                rc = {'mean': r, 'goals_achieved': sum(v > thr for v in vals), 'goals_total': len(vals),
                      'method': 'mean of all goal scores; achieved = score above not_achieved_max'}
            elif k == 'pembobotan':
                parts = [s * wt / 100 for s, wt in zip(row['scores'], w['weights'])]
                rp = [int(half_up(p)) for p in parts]
                r = sum(rp)
                rc = {'weighted_parts': [half_up(p, 2) for p in parts], 'weighted_parts_rounded': rp,
                      'result': r, 'exact_sum': half_up(sum(parts), 2),
                      'method': 'each weighted part rounded half up, then summed (as in the printed table)'}
            elif k == 'persentase':
                a = sum(s >= w['achieved_from'] for s in row['scores'])
                r = half_up(a / len(row['scores']) * 100)
                rc = {'goals_achieved': a, 'goals_total': len(row['scores']), 'result': r,
                      'method': 'goals with score >= achieved_from / goals x 100'}
            elif k in ('rata_rata', 'deskripsi_poin_penting'):
                r = half_up(sum(row['scores']) / len(row['scores']), 2)
                rc = {'result': r, 'method': 'mean of the scores'}
            else:
                raise SystemExit('unknown example ' + k)
            p = printed_num(row.get('printed_result'))
            rc['matches_printed'] = None if p is None else (p == r)
            row['recomputed'] = rc

# Madrasah assessment wording from SIGRAK's signed KMA 1503/2025 scan (D-663, RS-69 interview).
# Fondasi follows the Ditjen Pendis circulation copy where the two differ; the scan is authoritative here.
# Run from the repository root: the scan is read to check its hash.
KMA_SCAN = 'docs/sources/KMA_No_1503_Tahun_2025_Pedoman_Implementasi_Kurikulum_Madrasah.pdf'
KMA_SCAN_SHA = '3d523b12ed975efefe3c9b90fd9a9765bc58c2d1996ae7318fbc009544d25527'
assert hashlib.sha256(open(KMA_SCAN, 'rb').read()).hexdigest() == KMA_SCAN_SHA, 'KMA scan sha mismatch'
A = D['madrasah']['assessment']
CIRC_P0 = 'terpadu, berarti tidak terpisah dengan proses pembelajaran, bukan hanya penilaian di akhir;'
SCAN_P0 = 'terpadu dan tidak terpisah dengan pembelajaran;'
CIRC_FORMS = A['forms']
assert A['principles'][0] == CIRC_P0 and CIRC_FORMS.count('Sementara itu, asesmen sumatif') == 1
assert A['page'] == 67 and A['published_printed_page'] == 68
A['principles'][0] = SCAN_P0
A['forms'] = CIRC_FORMS.replace('Sementara itu, asesmen sumatif', 'Sedangkan asesmen sumatif')
del A['published_printed_page']
A['source_note'] = ('Text as printed in SIGRAK\'s signed KMA 1503/2025 scan, printed p. 67 (PDF p. 67), read on page images; '
                    'the scan is authoritative (D-663, RS-69 interview). Principles b-d, definition, techniques and '
                    'further rules are the same in both copies.')
A['circulation_variant'] = {
    'note': 'Secondary, for reference only: wording of the copy circulated by Ditjen Pendis (letter '
            'B-249/Dt.I.I.1/Dt.I.I/PP.00/10/2025, 2025-10-20, published by Kanwil Kemenag Sulawesi Tengah) where it '
            'differs from the signed scan, as Fondasi recorded it. Not used by SIGRAK (D-663).',
    'printed_page': 68,
    'principles_0': CIRC_P0,
    'forms': CIRC_FORMS,
}
K = D['sources']['KMA']
K['sigrak_file'] = KMA_SCAN
K['sigrak_sha256'] = KMA_SCAN_SHA
K['note'] = ('SIGRAK\'s signed scan (sigrak_file, 72 pp., no text layer, read on page images) is authoritative for the '
             'madrasah wording (D-663, RS-69 interview). Fondasi followed the Ditjen Pendis circulation copy '
             '(published_copy, printed p. 68), which differs in principle a and in "Sementara itu" for "Sedangkan"; '
             'that wording is kept in madrasah.assessment.circulation_variant.')

# Worked examples: printed numbers and recomputed blocks both kept; recomputed is the reference for app tests (D-665).
W = {w['key']: w for w in D['guide']['processing']['worked_examples']}
assert W['deskripsi_poin_penting']['note'] == 'NA Sumatif (S) as printed; see errata.'
W['deskripsi_poin_penting']['note'] = ('NA Sumatif (S) as printed (74,5; see errata). The recomputed value 74,75 is the '
                                       'reference for app tests; the printed number stays as printed (D-665).')
assert 'note' not in W['persentase'] and W['persentase']['rows'][0]['pupil'] == 'Edo'
W['persentase']['note'] = ('The text explains Edo\'s result as 83% (erratum, see errata). The table\'s 75 (3 of 4 goals) '
                           'and the recomputed 75 are the reference for app tests (D-665).')
E0, E1 = D['errata'][0], D['errata'][1]
assert E0['page'] == 66 and E0['status'] == 'unresolved' and E1['page'] == 73
E0['sigrak_resolution'] = ('SIGRAK takes 75 (3 of 4 goals, as the table and the recomputed block give) as the correct '
                           'value and the reference for app tests; status stays as Fondasi set it (D-665).')
E1['sigrak_resolution'] = 'The recomputed 74,75 is the reference for app tests; 74,5 stays as printed (D-665).'

# Counts check against the manifest.
P = D['guide']
counts = {
 'dimensions': len(D['graduate_profile']['dimensions']),
 'competency_levels': len(D['graduate_profile']['levels']),
 'assessment_standard_rules': len(D['assessment_standard']['rules']),
 'report_format_fields': len(P['report']['format']['fields']),
 'report_minimum_components_sd_smk': len(P['report']['minimum_components'][0]['items']),
 'report_minimum_components_paud': len(P['report']['minimum_components'][1]['items']),
 'report_templates': len(P['report']['templates']),
 'worked_examples': len(P['processing']['worked_examples']),
 'school_decides': len(D['school_decides']),
 'errata': len(D['errata']),
 'cocurricular_guide_rules': len(D['graduate_profile']['cocurricular']['guide']['rules']),
}
mc = man['counts']
assert [counts[a] for a in counts] == [mc['dimensions'], mc['skl_levels'], mc['standar_penilaian_rules'], mc['report_format_fields'],
  mc['report_minimum_components_sd_smk'], mc['report_minimum_components_paud'], mc['report_templates'], mc['worked_examples'],
  mc['school_decides'], mc['errata'], mc['kokurikuler_guide_rules']], counts
for d in D['graduate_profile']['dimensions']:
    assert set(d['competencies']) == {'PAUD', 'SD', 'SMP', 'SMA', 'SMK'}

cross = json.load(open(sys.argv[3]))
meta = {
 'catalog': 'assessment_report_rules',
 'title': 'Aturan asesmen dan rapor',
 'version': man['version'],
 'status': 'draft',
 'review': {'reviewer': None, 'status': 'pending', 'reviewed_on': None,
   'notes': 'Waits for the D-447 pre-check (separate run) and the owner review (D-547). Tim Validasi SIGRAK re-checks it later in the console Validator.'},
 'source': {
   'fondasi_set': 'asesmen-rapor', 'fondasi_version': man['version'], 'fondasi_commit': 'b68fd7f',
   'file': 'data/asesmen-rapor/asesmen-rapor.json', 'sha256': sha, 'sha256_verified_against': 'data/asesmen-rapor/SHA256SUMS',
   'manifest_sha256': manifest_sha, 'fondasi_status': man['status'], 'licence': man['licence'],
   'official_documents': [dict(id=k, title=v['title'], **({'url': v['url']} if 'url' in v else {})) for k, v in F['sources'].items()],
   'fondasi_procedure': man['procedure'],
 },
 'converted_on': '2026-12-15',
 'decisions': {
   'D-549': "Fondasi set 'asesmen-rapor' taken as a SIGRAK draft: cross-check input for SIGRAK's assessment extracts (RS-61) and the SMP SKL for RS-46.",
   'D-547': 'The owner reviews the draft now (reviewer recorded as Pemilik SIGRAK); Tim Validasi SIGRAK re-checks later.',
   'D-663': "Madrasah assessment wording follows SIGRAK's signed KMA 1503/2025 scan (printed p. 67); the Ditjen Pendis circulation wording is kept as madrasah.assessment.circulation_variant (RS-69 interview).",
   'D-665': 'Worked examples keep the printed numbers and the SIGRAK recomputed blocks; the recomputed value is the reference for app tests (Edo 74,75 on PPA p. 73; 75 for the PPA p. 66 erratum).',
 },
 'purpose': 'Reference and cross-check data only. It does not replace docs/data/regulations/ extracts and no importer reads it yet.',
 'conventions': [
   'Content is Fondasi asesmen-rapor 2026-12-01 unchanged except key names and the SIGRAK changes listed here: Fondasi keys in Indonesian are renamed to English snake_case (key_map). Text values stay in Indonesian as printed, including printing errors (see errata).',
   'SIGRAK changes: madrasah.assessment principle a and forms text from the signed KMA 1503/2025 scan, with the circulation wording in circulation_variant (D-663); sources.KMA.sigrak_file, sigrak_sha256 and note; notes on the worked examples persentase and deskripsi_poin_penting and sigrak_resolution on errata[0] and errata[1] (D-665).',
   'Kept as codes: source ids (PPA, P21, P10, P13, KMA, PK), level codes (PAUD, SD, SMP, SMA, SMK) and the values of key fields. Dimension keys equal the codes in docs/data/regulations/graduate-competency-standard-permendikdasmen-10-2025.json.',
   'page is the PDF page: PPA printed page + 8, PK printed page + 6 (same as SIGRAK regulation extracts).',
   'example: true marks the guide examples; school_decides: true marks what the guide leaves to the teacher or school. school_decides[].path uses the renamed keys; fondasi_path keeps the original.',
   'recomputed (in guide.processing.worked_examples) is a SIGRAK addition built by script from the printed scores, with matches_printed; null means the guide prints no result. Printed numbers stay as printed; the recomputed value is the reference for app tests (D-665).',
   'English only in note, notes, summary, reason, method, cross_check and meta fields.',
 ],
 'key_map': KEYMAP,
 'counts': counts,
 'cross_check_note': cross['note'],
}
out = {'meta': meta}
out.update(D)
out['cross_check'] = cross['items']
json.dump(out, open(OUT, 'w'), ensure_ascii=False, indent=1)
open(OUT, 'a').write('\n')
print(sha, counts)
