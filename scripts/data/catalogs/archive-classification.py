import json, hashlib, sys
src, out = sys.argv[1], sys.argv[2]
def load(f):
    b = open(f'{src}/{f}', 'rb').read()
    return json.loads(b), hashlib.sha256(b).hexdigest()
sums = dict(l.split()[::-1] for l in open(f'{src}/SHA256SUMS'))
man, mh = load('manifest.json')
kd, kdh = load('kemendagri.json'); kg, kgh = load('kemenag.json')
assert sums['kemendagri.json'] == kdh and sums['kemenag.json'] == kgh and sums['manifest.json'] == mh
assert man['version'] == '2026-07-13'
idx = {('kemendagri', c['code']): (s['key'], c) for s in kd['sections'] for c in s['codes'] if s['key'] == 'B'}
idx.update({('kemenag', c['code']): (None, c) for c in kg['codes']})
LEV = {'kemendagri': ['SD', 'SMP'], 'kemenag': ['MI', 'MTs']}
S = [  # scheme, code, levels, school_use (id), label_support (en)
 ('kemendagri','800.1.11.1',None,'Surat perintah dinas dan surat tugas pegawai','Label "Surat Perintah Dinas/Surat Tugas" under 800.1.11 Administrasi Pegawai: assigning duties to staff. An ordinary code here; not the default for the K4 SK pembagian tugas (D-662).'),
 ('kemendagri','400.3.5.1',None,'Surat keputusan pembagian tugas mengajar (K4), kurikulum sekolah, dan bahan ajar SD/SMP','Label "Kurikulum, bahan ajar" under 400.3.5 Pendidikan Dasar dan Menengah Pertama. Default code for the K4 SK pembagian tugas mengajar in Kemendagri schools; the school may change it in its settings, for example when a regency Perbup sets another code (D-662).'),
 ('kemendagri','400.3.5.4',None,'Lomba dan penghargaan peserta didik','Label "Lomba, penghargaan, penganugerahan" under 400.3.5.'),
 ('kemendagri','400.3.5.5',None,'Bantuan Operasional Satuan Pendidikan (BOS/BOSP)','Label "Bantuan operasional sekolah (BOS)" under 400.3.5.'),
 ('kemendagri','400.3.5.6',None,'Bantuan untuk peserta didik dari keluarga miskin','Label "Bantuan Siswa Miskin" under 400.3.5.'),
 ('kemendagri','400.3.11.1',None,'Asesmen dan penilaian akademik','Label "Penilaian Akademik" under 400.3.11 Penilaian Pendidikan; printed as 400.3.11 (erratum, resolved in Fondasi).'),
 ('kemendagri','400.3.11.2',None,'Penilaian nonakademik','Label "Penilaian Non Akademik"; printed as 400.3.12 (erratum, resolved in Fondasi).'),
 ('kemendagri','400.3.12.1',None,'Data peserta didik, pendidik, dan tenaga kependidikan','Label "Data peserta didik, pendidik dan tenaga kependidikan".'),
 ('kemendagri','400.3.13.2',None,'Sarana pendidikan sekolah','Label "Sarana Pendidikan" under 400.3.13 Prasarana dan Sarana Pendidikan.'),
 ('kemendagri','000.1.5',None,'Notula rapat','Label "Rapat pimpinan antara lain: Notula/Risalah Rapat".'),
 ('kemendagri','000.2.1',None,'Inventaris barang sekolah','Label "Inventarisasi dan Penyimpanan" under 000.2 PERLENGKAPAN.'),
 ('kemendagri','000.4.6',None,'Layanan perpustakaan sekolah','Label "Layanan Perpustakaan".'),
 ('kemendagri','000.5.3',None,'Pengelolaan arsip sekolah','Label "Pengelolaan Arsip Dinamis".'),
 ('kemendagri','400.14.12',None,'Ucapan terima kasih, ucapan selamat, dan belasungkawa','Label "Ucapan Terimakasih, Ucapan Selamat, Bela Sungkawa, Permohonan Maaf".'),
 ('kemendagri','800.1.4.4',None,'Sasaran kinerja pegawai dan penilaian kinerja','Label "Standar Kinerja Pegawai (SKP) dan Penilaian Prestasi Kerja".'),
 ('kemendagri','800.1.11.4',None,'Cuti tahunan pegawai','Label "Cuti Tahunan"; the other kinds of leave are 800.1.11.2-800.1.11.7.'),
 ('kemendagri','800.1.11.13',None,'Kenaikan gaji berkala','Label "Pengurusan Kenaikan Gaji Berkala, Mutasi Gaji/ tunjangan".'),
 ('kemendagri','800.2.2',None,'Pendidikan dan pelatihan pegawai','Label "Pendidikan dan Pelatihan" under 800.2.'),
 ('kemenag','PP.00.4',['MI'],'Surat keputusan pembagian tugas guru (K4), kurikulum, dan urusan siswa di MI','Description: letters on siswa, kurikulum, tenaga edukatif, sarana for RA and MI. Proposed code for the K4 SK pembagian tugas in an MI.'),
 ('kemenag','PP.00.5',['MTs'],'Surat keputusan pembagian tugas guru (K4), kurikulum, dan urusan siswa di MTs','Description: letters on siswa, kurikulum, tenaga edukatif, sarana for Madrasah Tsanawiyah. Proposed code for the K4 SK pembagian tugas in an MTs.'),
 ('kemenag','PP.01.1',None,'Ujian dan ijazah madrasah','Description: evaluasi/ujian dan ijazah from TK/RA, MI, MTsN up to PTA.'),
 ('kemenag','PP.03.1',None,'Organisasi sekolah: OSIS, komite, MGMP','Description: organisasi intra/ekstra sekolah, siswa, guru, orang tua murid (OSIS, MGMP named).'),
 ('kemenag','PP.04',None,'Beasiswa peserta didik','Description: pemberian beasiswa, termasuk anak asuh.'),
 ('kemenag','KP.01.1',None,'Izin dan dispensasi pegawai','Label "IZIN/DISPENSASI" under KP.01 TATA USAHA KEPEGAWAIAN.'),
 ('kemenag','KP.01.2',None,'Surat keterangan pegawai','Label "KETERANGAN" under KP.01 TATA USAHA KEPEGAWAIAN.'),
 ('kemenag','KP.04.1',None,'Penilaian kinerja pegawai','Label "PENILAIAN" under KP.04 PENILAIAN DAN HUKUMAN.'),
 ('kemenag','KP.07.2',None,'Kenaikan gaji berkala','Label "KENAIKAN GAJI BERKALA".'),
 ('kemenag','KP.08.2',None,'Cuti pegawai','Label "CUTI" under KP.08 KESEJAHTERAAN.'),
 ('kemenag','KP.02.3',None,'Pelatihan dan kursus pegawai','Label "LATIHAN KURSUS" under KP.02 PENDIDIKAN DAN PELATIHAN.'),
 ('kemenag','KS.01.6',None,'Inventaris barang madrasah','Label "INVENTARIS PERLENGKAPAN".'),
 ('kemenag','KS.02',None,'Ketatausahaan madrasah','Label "KETATAUSAHAAN" under KS Kesekretariatan.'),
 ('kemenag','HM.02.2',None,'Perpustakaan madrasah','Label "KEPUSTAKAAN" under HM.02 DOKUMENTASI DAN KEPUSTAKAAN.'),
]
sug = []
for sch, code, lev, use, why in S:
    sec, c = idx[(sch, code)]
    e = {'scheme': sch, 'code': code}
    if sec: e['section'] = sec
    e.update({'label': c['label'], 'page': c['page'], 'levels': lev or LEV[sch], 'school_use': use, 'label_support': why})
    sug.append(e)
def srcblock(f, h, reg):
    return {'fondasi_set': 'klasifikasi-arsip', 'fondasi_version': man['version'], 'fondasi_commit': 'b68fd7f',
            'file': f'data/klasifikasi-arsip/{f}', 'sha256': h, 'sha256_verified_against': 'data/klasifikasi-arsip/SHA256SUMS', 'regulation': reg}
doc = {
 'meta': {
  'catalog': 'archive_classification',
  'title': 'Kode klasifikasi arsip untuk penomoran surat sekolah dan madrasah',
  'version': 'SIGRAK-ARSIP-2026-07-13-D1',
  'status': 'draft',
  'review': {'reviewer': 'Pemilik SIGRAK', 'status': 'pending', 'reviewed_on': None,
             'notes': 'Draft from Fondasi klasifikasi-arsip (RS-69, D-549). Needs the D-447 data pre-check by a separate run and the owner review (D-547).'},
  'source': [
   srcblock('kemendagri.json', kdh, 'Peraturan Menteri Dalam Negeri Nomor 83 Tahun 2022 tentang Kode Klasifikasi Arsip di Lingkungan Kementerian Dalam Negeri dan Pemerintah Daerah (Berita Negara RI Tahun 2022 Nomor 969), Lampiran A and B'),
   srcblock('kemenag.json', kgh, 'Keputusan Menteri Agama Nomor 44 Tahun 2010 tentang Pedoman Penataan Kearsipan di Lingkungan Kementerian Agama, Lampiran BAB III B.2.a; use confirmed by Peraturan Menteri Agama Nomor 12 Tahun 2026 tentang Tata Naskah Dinas pada Kementerian Agama, Lampiran pp. 52-53'),
  ],
  'fondasi_manifest': {'file': 'data/klasifikasi-arsip/manifest.json', 'sha256': mh, 'status': man['status'], 'procedure': man['procedure']},
  'converted_on': '2026-12-15',
  'decisions': {
   'D-549': "Fondasi klasifikasi-arsip is taken as a SIGRAK draft, first for the letter number of the K4 SK pembagian tugas.",
   'D-547': 'Data drafts go to the owner review (later Tim Validasi SIGRAK in the console Validator).',
   'D-662': 'The K4 SK pembagian tugas mengajar in Kemendagri schools uses 400.3.5.1 by default; the school may change it in its settings. Madrasah: PP.00.4 (MI), PP.00.5 (MTs).',
  },
  'conventions': [
   'Codes, labels, levels, parents, child counts, pages and errata are copied unchanged from the Fondasi files: official codes only, labels as printed (spelling errors included, see errata).',
   'schemes.kemendagri is Permendagri 83/2022: section A for the ministry itself, section B for regional governments and their units. SD negeri and SMP negeri, as units of the kabupaten/kota Dinas Pendidikan, use section B. A Perkada of the school\'s region, where one exists, wins over this list.',
   'schemes.kemenag is KMA 44/2010: MI negeri and MTs negeri (satuan kerja/UPT of the Kementerian Agama) use it.',
   'Private schools and madrasah are not bound by either regulation; SIGRAK offers the scheme of the supervising office as the default (Dinas Pendidikan: kemendagri section B; Kemenag: kemenag) and lets the foundation keep its own codes.',
   'school_suggestions is a SIGRAK proposal, not part of either regulation: codes a school typically uses, listed only where the code\'s own label or printed description supports the use. school_use is Indonesian text for the UI; label_support says why.',
   'The letter-number layout is set by the applicable tata naskah dinas rules, not by this classification. No retention schedule (JRA) is included; neither regulation contains one.',
  ],
  'counts': {
   'kemendagri_codes': sum(len(s['codes']) for s in kd['sections']),
   'kemendagri_section_a': len(kd['sections'][0]['codes']),
   'kemendagri_section_b': len(kd['sections'][1]['codes']),
   'kemendagri_errata': len(kd['errata']),
   'kemenag_codes': len(kg['codes']),
   'kemenag_errata': len(kg['errata']),
   'school_suggestions_kemendagri': sum(1 for s in sug if s['scheme'] == 'kemendagri'),
   'school_suggestions_kemenag': sum(1 for s in sug if s['scheme'] == 'kemenag'),
  },
 },
 'scheme_use': {k: man['schemes'][k] for k in ('kemendagri', 'kemenag', 'kemendikdasmen', 'private_schools')},
 'school_suggestions': {
  'status': 'sigrak_proposal',
  'sk_task_assignment': {'kemendagri': '400.3.5.1', 'kemenag_mi': 'PP.00.4', 'kemenag_mts': 'PP.00.5',
                         'school_may_change': True,
                         'note': 'Defaults per D-662: Kemendagri schools use 400.3.5.1, the school may change it in its settings (for example when a regency Perbup sets another code); madrasah keep PP.00.4 (MI) and PP.00.5 (MTs).'},
  'items': sug,
 },
 'schemes': {'kemendagri': kd, 'kemenag': kg},
}
m = doc['meta']['counts']
assert m['kemendagri_codes'] == man['counts']['kemendagri_codes'] and m['kemenag_codes'] == man['counts']['kemenag_codes']
assert m['kemendagri_errata'] == man['counts']['kemendagri_errata'] and m['kemenag_errata'] == man['counts']['kemenag_errata']
# compact output: one code object per line
CODE = '\x00%d\x00'; store = []
def mark(o):
    if isinstance(o, dict):
        if 'code' in o and 'label' in o and 'level' in o:
            store.append(json.dumps(o, ensure_ascii=False)); return CODE % (len(store)-1)
        return {k: mark(v) for k, v in o.items()}
    if isinstance(o, list): return [mark(v) for v in o]
    return o
txt = json.dumps(mark(doc), ensure_ascii=False, indent=1)
import re
txt = re.sub(r'"\\u0000(\d+)\\u0000"', lambda mm: store[int(mm.group(1))], txt)
assert json.loads(txt) == doc
open(out, 'w', encoding='utf-8').write(txt + '\n')
