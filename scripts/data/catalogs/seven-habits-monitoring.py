import json, sys, hashlib, copy
src_path, cat_path, out_path = sys.argv[1:4]
raw = open(src_path, 'rb').read()
sha = hashlib.sha256(raw).hexdigest()
assert sha == 'b8fb762357f45b4f96eb099e7bfb7e1ff15235905f6521d0493054fe4b4108d4', sha
s = json.loads(raw)
cat = json.load(open(cat_path))
sig = {h['label']: h for h in cat['habits_7kaih']}
fkey2sig = {}
habits = []
for h in s['habits']:
    t = sig[h['label']]  # labels must match exactly
    fkey2sig[h['key']] = t['key']
    n = {'no': h['no'], 'key': t['key'], 'code': t['code'], 'fondasi_key': h['key'],
         'label': h['label'], 'label_seb': h['label_seb'], 'label_recap': h['label_recap'],
         'summary': h['summary'], 'summary_source': h['summary_source'],
         'definition': h['definition'], 'parent_tip': h['parent_tip']}
    for k in ('recommended_time', 'journal_time_field'):
        if k in h: n[k] = h[k]
    if n['key'] == 'sleep_early' and 'recommended_time' in n:
        n['recommended_time'] = dict(n['recommended_time'], see='sleep_need_by_age')
    habits.append(n)
assert len(habits) == 7 and [h['code'] for h in habits] == [h['code'] for h in cat['habits_7kaih']]

lb = s['legal_basis']
legal = {'doc': lb['doc'], 'title': lb['title'], 'signed': lb['signed'], 'addressed_to': lb['addressed_to'],
         'eight_main_characters': lb['delapan_karakter_utama'],
         'four_education_centres': lb['catur_pusat_pendidikan'],
         'who_encourages': lb['who_encourages'], 'habits_printed': lb['habits_printed'],
         'approach': lb['approach'], 'morning_gathering': lb['pagi_ceria'],
         'regional_monitoring': lb['regional_monitoring'], 'regional_monitoring_by': lb['regional_monitoring_by'],
         'reporting_printed': lb['reporting_printed'], 'basis_regulations': lb['basis_regulations']}

st = copy.deepcopy(s['screen_time'])
st['principle_3s'] = st.pop('principle_3s')
lim6 = [l for l in st['limits'] if l.get('age_from') == 6]
assert len(lim6) == 1 and lim6[0]['hours_per_day_max'] == 3 and lim6[0]['hours_printed'] == '2-3 jam'
lim6[0].update({'hours_per_day_min': 2, 'hours_per_day_max': 3, 'hours_printed': '2-3 jam', 'app_flags_above_hours': 3,
                'decision': 'D-664: the printed range 2-3 hours is stored (min 2, max 3); the app flags more than 3 hours.'})
i6 = st['limits'].index(lim6[0])
st['limits'][i6] = {k: lim6[0][k] for k in ('age', 'age_from', 'hours_per_day_min', 'hours_per_day_max', 'hours_printed', 'app_flags_above_hours', 'decision')}

mon = copy.deepcopy(s['monitoring'])
eng = {'sudah_terbiasa': 'habituated', 'belum_terbiasa': 'not_yet_habituated'}
for c in mon['recap']['categories']:
    c['key'] = eng[c['key']]
mon['recap_rule_setting'] = {
    'chosen_by': 'school',
    'options': {'guides_two_categories': 'monitoring.recap (2 categories, sudah terbiasa at minimal 2/3 of the days of the month)',
                'rchk_three_categories': 'class_journal_recap.categories (3 categories, >=21 / 11-20 / <=10 days)'},
    'default': 'guides_two_categories',
    'decision': 'D-661 (RS-69 interview)'}

forms = copy.deepcopy(s['forms'])
forms['journal_common']['time_fields'] = {fkey2sig[k]: v for k, v in forms['journal_common']['time_fields'].items()}

r = copy.deepcopy(s['rchk'])
rkeys = {'Sudah terbiasa': 'habituated', 'Cukup terbiasa': 'fairly_habituated', 'Belum terbiasa': 'not_yet_habituated'}
cats = []
for c in r['categories']:
    cats.append(dict({'key': rkeys[c['label']]}, **c))
recap_wb = {'name': r['name'], 'version_printed': r['version_printed'], 'file': r['file'], 'filled_by': r['filled_by'],
            'file_name_rule': r['file_name_rule'], 'file_name_example': r['file_name_example'],
            'school_profile': r['school_profile'], 'class_profile': r['class_profile'],
            'student_fields': r['student_fields'], 'grades_by_level': r['jenjang_tingkat'],
            'months': r['months'], 'month_columns': r['month_columns'], 'student_statuses': r['status_siswa'],
            'cell_rule': r['cell_rule'], 'cell_validation': r['cell_validation'], 'categories': cats,
            'category_blank': r['category_blank'], 'category_inactive': r['category_inactive'],
            'final_category': r['final_category'], 'recap_sheets': r['recap_sheets'],
            'add_student': r['add_student'], 'remove_student': r['remove_student']}

conf = copy.deepcopy(s['conflicts'])
for v in conf[0]['values']:
    v['worship'] = v.pop('beribadah'); v['community'] = v.pop('bermasyarakat')

docs = {}
for k, d in s['documents'].items():
    docs[k] = {x: d[x] for x in ('title', 'numbers', 'date', 'date_printed', 'file', 'url', 'url_published', 'mirrors', 'sha256', 'pages') if x in d}
tpl = {'folder': s['templates']['folder'],
       'files': [{x: f[x] for x in ('name', 'sha256', 'content')} for f in s['templates']['files']]}

roles = s['roles']
out = {
 'meta': {
  'catalog': 'seven_habits_monitoring',
  'title': 'Katalog pemantauan Gerakan Tujuh Kebiasaan Anak Indonesia Hebat (7 KAIH)',
  'version': 'SIGRAK-KAT-2026-R1-DRAFT',
  'status': 'draft',
  'review': {'reviewer': None, 'status': 'pending',
             'notes': 'Needs a D-447 data pre-check by a separate run, then owner review (D-547). Curriculum data and academic rules are high tier (D-542).'},
  'source': {
   'fondasi_set': 'kebiasaan-anak-hebat',
   'fondasi_version': '2026-12-01',
   'fondasi_commit': 'b68fd7f',
   'file': 'data/kebiasaan-anak-hebat/kebiasaan-anak-hebat.json',
   'sha256': sha,
   'sha256_checked_against': 'data/kebiasaan-anak-hebat/SHA256SUMS (match)',
   'fondasi_status': s and 'ready (R-21 awaits a signed final SE Sesjen 14/2025; the ministry downloads are marked DRAFT)',
   'licence': 'Public government documents',
   'official_documents': [
    'SEB Mendikdasmen 1/2025, Mendagri 800.2.1/225/SJ, Menag 1/2025 tentang Penguatan Pendidikan Karakter melalui Pembiasaan di Satuan Pendidikan (16 Januari 2025)',
    'Panduan Penerapan Gerakan 7 KAIH, Kemendikdasmen, Maret 2025: PAUD, SD, SMP, SMA/SMK, SLB, Orang Tua/Wali',
    'Folder template resmi bit.ly/template7kaih: Catatan Harian (PDF) dan Rekapitulasi Catatan Harian Kelas (RCHK) Versi 0.9'
   ],
   'official_documents_detail': 'documents (SHA-256 and URL per PDF) and templates in this file'
  },
  'converted_on': '2026-12-15',
  'decisions': {
   'D-549': 'Fondasi set kebiasaan-anak-hebat taken as a SIGRAK draft; habits are keyed to habits_7kaih in cocurricular-themes.json (no second habit list).',
   'D-547': 'Data drafts go to the owner for review; Tim Validasi SIGRAK later.',
   'D-661': 'RS-69 interview: both recap rules stay; the school chooses one in its settings; the default is the guides\' 2-category rule.',
   'D-664': 'Screen time for age 6 and over is stored as the printed range 2-3 hours (min 2, max 3); the app flags above 3.'
  },
  'conventions': [
   'Keys are English snake_case; values are Indonesian as printed in the official documents (printing errors kept, see errata).',
   'habits[].key and habits[].code are the key and code of habits_7kaih in docs/data/catalogs/cocurricular-themes.json; habits[].fondasi_key keeps the Fondasi key only for a later update check and is never shown.',
   'label follows the guides and SEB; label_recap is the wording of the teacher monthly form and RCHK (Taat Beribadah, Aktif Bermasyarakat). The UI label stays the habits_7kaih label (D-207: Tidur Cepat).',
   "Document codes seb, paud, sd, smp, sma (SMA/SMK), slb, ortu (Orang Tua/Wali) are Fondasi's document keys, kept unchanged; pages are PDF pages.",
   'Recap categories carry English keys added by SIGRAK (habituated, fairly_habituated, not_yet_habituated); labels are as printed. No other codes are added.',
   'Two recap rules exist and are both kept: the guides (2 categories, minimal 2/3 of the days of the month) and the RCHK workbook (3 categories, fixed day thresholds). Both stay; the school chooses one in its settings, default the guides\' 2-category rule (monitoring.recap_rule_setting, D-661 (RS-69 interview)).',
   'Screen time for age 6 and over keeps the printed range 2-3 hours as hours_per_day_min 2 and hours_per_day_max 3; the app flags more than 3 hours (D-664). The printed text is unchanged.',
   'Templates are examples; schools may adapt them and move them to online forms (monitoring.templates_are_examples).'
  ],
  'renamed_from_fondasi': {
   'legal_basis.delapan_karakter_utama': 'legal_basis.eight_main_characters',
   'legal_basis.catur_pusat_pendidikan': 'legal_basis.four_education_centres',
   'legal_basis.pagi_ceria': 'legal_basis.morning_gathering',
   'isi_piringku': 'my_plate_guide',
   'rchk': 'class_journal_recap',
   'rchk.jenjang_tingkat': 'class_journal_recap.grades_by_level',
   'rchk.status_siswa': 'class_journal_recap.student_statuses',
   'roles.guru / orang_tua / satuan_pendidikan': 'roles.teacher / parent / school',
   'habits[].key, forms.journal_common.time_fields keys, conflicts habit-label keys': 'habits_7kaih keys',
   'monitoring.recap.categories[].key sudah_terbiasa / belum_terbiasa': 'habituated / not_yet_habituated'
  },
  'dropped': [
   'read_from_images (41 units): the converter proof of which units were read on page images; kept in Fondasi.',
   "legal_basis.reporting: the government reporting chain (Bupati/Wali Kota, Gubernur, Kemendagri, Kemenag offices); not a school task. reporting_printed is kept.",
   'documents.*: bytes, text-layer note and kept_in_sources flag (title, numbers, date, file, URL, SHA-256 and page count kept).',
   'templates.files[]: Google Drive IDs and byte sizes (name, SHA-256 and content kept); class_journal_recap.read_from (converter note).',
   "roles: Fondasi's notes on what it does not store (teacher role headings kept)."
  ],
  'counts': {}
 },
 'name': s['name'],
 'abbreviation': s['abbreviation'],
 'launched': s['launched'],
 'legal_basis': legal,
 'related_pending': s['related_not_retrieved'],
 'habits': habits,
 'sleep_need_by_age': s['sleep_need_by_age'],
 'screen_time': st,
 'my_plate_guide': s['isi_piringku'],
 'monitoring': mon,
 'mechanism': s['mechanism'],
 'forms': forms,
 'class_journal_recap': recap_wb,
 'roles': {'teacher': roles['guru'], 'teacher_note': 'the four headings of "5. Peran Guru" for every habit in the PAUD, SD, SMP and SMA/SMK guides; the SLB guide adds Pendamping', 'monitoring': roles['monitoring']},
 'documents': docs,
 'templates': tpl,
 'errata': s['errata'],
 'conflicts': conf,
}
out['meta']['source']['fondasi_status'] = 'ready (R-21 awaits a signed final SE Sesjen 14/2025; the ministry downloads are marked DRAFT)'
c = out['meta']['counts']
c['habits'] = len(habits)
c['definition_variants'] = sum(len(h['definition']) for h in habits)
c['parent_tips'] = sum(1 for h in habits if 'parent_tip' in h)
c['sleep_groups'] = len(out['sleep_need_by_age']['groups'])
c['screen_time_limits'] = len(st['limits'])
c['mechanism_variants'] = len(out['mechanism'])
c['mechanism_steps'] = sum(len(m['steps']) for m in out['mechanism'])
c['journal_forms'] = len(forms['journal'])
c['forms'] = len(forms['journal']) + 2
c['recap_categories_guides'] = len(mon['recap']['categories'])
c['recap_categories_rchk'] = len(cats)
c['rchk_student_statuses'] = len(recap_wb['student_statuses'])
c['documents'] = len(docs)
c['template_files'] = len(tpl['files'])
c['errata'] = len(out['errata'])
c['conflicts'] = len(conf)
with open(out_path, 'w', encoding='utf-8') as f:
    json.dump(out, f, ensure_ascii=False, indent=2); f.write('\n')
print(json.dumps(c))
