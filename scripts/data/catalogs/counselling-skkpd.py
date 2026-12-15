import json, sys, hashlib
src = sys.argv[1]; out = sys.argv[2]
raw = open(src, 'rb').read()
sha = hashlib.sha256(raw).hexdigest()
assert sha == "73b8194f0269e96fd1e60b885a74562bf855397c4480cd8fbf3c39eadd984df7", sha
d = json.loads(raw)
by_id = {i["id"]: i for i in d["items"]}
keys = ["landasan_hidup_religius","landasan_perilaku_etis","kematangan_emosi","kematangan_intelektual",
        "kesadaran_tanggung_jawab_sosial","kesadaran_gender","pengembangan_pribadi",
        "perilaku_kewirausahaan_kemandirian_perilaku_ekonomis","wawasan_dan_kesiapan_karir",
        "kematangan_hubungan_dengan_teman_sebaya"]
sd, smp = by_id["IN-001"], by_id["IN-002"]
assert len(sd["items"]) == 10 and len(smp["items"]) == 10
for a, b in zip(sd["items"], smp["items"]):
    assert a["aspek"] == b["aspek"] and a["no"] == b["no"]
aspects = [{"no": it["no"], "key": keys[n], "label": it["aspek"]} for n, it in enumerate(sd["items"])]

def doc(item):
    s = item["sources"][0]
    return {"owner": item["owner"], "year": item["year"], "url": s["url"], "source_kind": s["kind"],
            "pdf_sha256": s["sha256"], "date_published": s["date_published"], "pages_read": s["pages_read"],
            "hosting_note": s["note"], "licence": item["licence_or_copyright"]}

def level(item, code, applies, tables, stage_labels, extra_notes):
    rows = []
    for n, it in enumerate(item["items"]):
        rows.append({"no": it["no"], "aspect_key": keys[n], "aspect": it["aspek"],
                     "developmental_task": it["tugas_perkembangan"],
                     "recognition": it["pengenalan"], "accommodation": it["akomodasi"], "action": it["tindakan"],
                     "source_ref": it["page"]})
    return {"school_level": code, "applies_to": applies, "fondasi_item": item["id"],
            "title": item["title"], "fondasi_confidence": item["confidence"],
            "verification": "unverified_secondary_copy",
            "document": doc(item), "tables": tables, "stage_labels": stage_labels,
            "notes": extra_notes, "items": rows}

data = {
 "meta": {
  "catalog": "counselling_skkpd",
  "title": "Standar Kompetensi Kemandirian Peserta Didik (SKKPD) SD dan SMP",
  "version": "SIGRAK-BK-SKKPD-2026-D1",
  "status": "draft",
  "review": {"reviewer": "Pemilik SIGRAK (nanti Tim Validasi SIGRAK)", "status": "pending",
             "notes": "Draft from Fondasi for RS-47 (D-549). Needs the D-447 pre-check against the 2016 Ditjen GTK guides in a separate run, then owner review (D-547)."},
  "source": {
   "fondasi_set": "bimbingan-konseling",
   "fondasi_version": "2026-11-30",
   "fondasi_commit": "b68fd7f",
   "file": "data/bimbingan-konseling/instrumen.json",
   "fondasi_items": ["IN-001", "IN-002"],
   "sha256": sha,
   "sha256_verified_against": "data/bimbingan-konseling/SHA256SUMS",
   "fondasi_status": "reviewed (F-048): the SKKPD lists IN-001 and IN-002 are reference data apps follow",
   "official_documents": [
     {"title": "Panduan Operasional Penyelenggaraan Bimbingan dan Konseling Sekolah Dasar (SD), Ditjen GTK Kemendikbud, revisi final 21 Desember 2016",
      "tables": "Tabel 2 (printed p. 16) and Tabel 3 (printed pp. 17-18)", "source_kind": "secondary",
      "url": sd["sources"][0]["url"], "pdf_sha256": sd["sources"][0]["sha256"]},
     {"title": "Panduan Operasional Penyelenggaraan Bimbingan dan Konseling Sekolah Menengah Pertama (SMP), Ditjen GTK Kemendikbud, 2016 (revisi final)",
      "tables": "Tabel 2 (printed p. 13) and Tabel 3 (printed pp. 14-15)", "source_kind": "secondary",
      "url": smp["sources"][0]["url"], "pdf_sha256": smp["sources"][0]["sha256"]},
     {"title": "Rambu-rambu Penyelenggaraan Bimbingan dan Konseling dalam Jalur Pendidikan Formal (Depdiknas, 2007)",
      "role": "Original source of the ten aspects and of Tabel 3, as printed in both guides (SD p. 17, SMP p. 2); not read by Fondasi."}
   ]
  },
  "converted_on": "2026-12-15",
  "decisions": {
   "D-549": "The bimbingan-konseling SKKPD lists are taken as a SIGRAK draft for RS-47 (BK module).",
   "D-547": "Data drafts go to the owner's review now and to Tim Validasi SIGRAK in the console Validator later."
  },
  "conventions": [
   "Keys are English snake_case; aspect names, developmental tasks and stage texts are Indonesian, copied exactly as Fondasi transcribed them from the printed tables (typos and missing spaces kept, not corrected).",
   "No codes are invented: aspects carry the printed row number (no) and a snake_case key derived from the printed name; the key is the same in SD and SMP.",
   "recognition, accommodation and action hold the printed Pengenalan, Akomodasi and Tindakan columns of Tabel 3; developmental_task holds the Tabel 2 task the guide pairs with the aspect.",
   "School level picks the list: MI uses SD, MTs uses SMP (Fondasi IN-001, IN-002).",
   "source_ref uses the printed page numbers of the guides (PDF page = printed page + 9)."
  ],
  "verification": "Both guides are government documents, but the only copies found are on non-government hosts (SD: UNY eprints; SMP: a personal WordPress blog); Fondasi marks these sources 'secondary'. Each level therefore carries verification 'unverified_secondary_copy' until the D-447 pre-check or an official copy confirms the text.",
  "usage_notes": [
   "The guides say the aspect becomes the competence, the internalisation stage the general aim, and the task detail the topic of a classical guidance RPL.",
   "SKKPD is a framework, not a questionnaire, and has no scoring; attainment is measured with ITP (Inventori Tugas Perkembangan) or school-made instruments.",
   "The framework is reference data without personal data; a pupil's SKKPD or ITP profile is personal data for guru BK only (Fondasi IN-001).",
   "Do not label a pupil 'belum mandiri' in any pupil- or parent-facing view; SKKPD attainment is a counsellor planning tool (Fondasi IN-002)."
  ]
 },
 "aspects": aspects,
 "stages": [
  {"key": "recognition", "label": "Pengenalan", "order": 1,
   "description": "pengenalan, untuk membangun pengetahuan dan pemahaman peserta didik/konseli terhadap perilaku atau standar kompetensi yang harus dipelajari dan dikuasai",
   "source_ref": "SD p. 17"},
  {"key": "accommodation", "label": "Akomodasi", "order": 2},
  {"key": "action", "label": "Tindakan", "order": 3}
 ],
 "levels": [
  level(sd, "SD", ["SD", "MI"], {"developmental_tasks": "Tabel 2, printed p. 16", "stages": "Tabel 3, printed pp. 17-18"},
        {"term": "tataran internalisasi tujuan", "recognition": "Pengenalan", "accommodation": "Akomodasi", "action": "Tindakan"},
        ["Tabel 3 is printed as quoted from 'Rambu-rambu Penyelenggaraan Bimbingan dan Konseling dalam Jalur Pendidikan Formal, 2007'.",
         "Fondasi transcribed from pdftotext -layout; missing spaces in the source ('Mempelajaricara-cara', 'yangmempertimbangkan') kept as printed."]),
  level(smp, "SMP", ["SMP", "MTs"], {"developmental_tasks": "Tabel 2, printed p. 13", "stages": "Tabel 3, printed pp. 14-15"},
        {"term": "tahap", "recognition": "Tahap Pengenalan", "accommodation": "Tahap Akomodasi", "action": "Tahap Tindakan"},
        ["The guide cites Depdikbud 2007 for the ten aspects (printed p. 2): 'SKKPD pada satuan SMP mencakup 10 aspek perkembangan'.",
         "Tabel 2 row 2 prints 'anggota masyarakat, dan minat manusia', a typo of 'umat manusia' used in the narrative on p. 12; kept as printed."])
 ]
}
with open(out, "w", encoding="utf-8") as f:
    json.dump(data, f, ensure_ascii=False, indent=2); f.write("\n")
