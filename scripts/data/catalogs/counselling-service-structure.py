import json, sys, hashlib
src_dir, out = sys.argv[1], sys.argv[2]
raw = open(f"{src_dir}/struktur-layanan.json", "rb").read()
sha = hashlib.sha256(raw).hexdigest()
sums = {l.split()[1]: l.split()[0] for l in open(f"{src_dir}/SHA256SUMS") if l.strip()}
assert sums["struktur-layanan.json"] == sha, "SHA256SUMS mismatch"
man = json.load(open(f"{src_dir}/manifest.json"))
assert man["version"] == "2026-11-30", man["version"]
s = json.loads(raw)
docs = json.load(open(f"{src_dir}/dokumen.json"))["documents"]

def q(o, extra=()):
    r = {"doc": o["doc"]} if "doc" in o else {}
    for k in ("ref", "quote", "page") + tuple(extra):
        if k in o: r[k] = o[k]
    return r

def lst(o, items_key="items"):
    return {"doc": o["doc"], "ref": o["ref"], items_key: o[{"items":"items","steps":"steps"}[items_key]]}

official = []
for did in s["documents_used"]:
    d = docs[did]
    e = {"id": did, "title": d["title"], "date": d.get("date"), "status": d.get("status"),
         "sha256": d.get("sha256"), "url": d.get("url")}
    for k in ("published_on", "official"):
        if k in d: e[k] = d[k]
    official.append({k: v for k, v in e.items() if v is not None})

aw = s["alokasi_waktu"]
lvl = {"SD/MI": "sd_mi", "SMP/MTs": "smp_mts", "SMA/MA/SMK/MAK": "sma_ma_smk_mak"}
sp = s["sistematika_program"]
sl = s["strategi_layanan"]
bk = s["beban_kerja_2025"]
k25 = s["kompetensi_2025"]
db = s["dukungan_bertingkat"]

data = {
 "meta": {
  "catalog": "counselling_service_structure",
  "title": "Struktur layanan bimbingan dan konseling (BK) SD/MI dan SMP/MTs",
  "version": "SIGRAK-KAT-2026-R1",
  "status": "draft",
  "review": {"reviewer": None, "status": "pending",
             "notes": "Draft for the D-447 pre-check (separate run) and the owner's review (D-547); Tim Validasi SIGRAK later (D-541)."},
  "source": {
   "fondasi_set": "bimbingan-konseling",
   "fondasi_version": man["version"],
   "fondasi_commit": "b68fd7f",
   "file": "data/bimbingan-konseling/struktur-layanan.json",
   "sha256": sha,
   "sha256_verified_against": "data/bimbingan-konseling/SHA256SUMS",
   "fondasi_about": s["about"],
   "official_documents": official
  },
  "converted_on": "2026-12-15",
  "decisions": {
   "D-549": "Fondasi bimbingan-konseling service structure taken as a SIGRAK draft for RS-47 (BK module); docs/fondasi/counselling.md is the reference and SIGRAK decisions win where they differ.",
   "D-547": "Draft data goes to the owner's review before it becomes active."
  },
  "conventions": [
   "Keys are English snake_case. Quotes, labels and list items are Indonesian, exactly as printed in the official document (no EYD corrections inside quotes).",
   "doc names an entry of meta.source.official_documents (id); ref is the article or Lampiran section; page is the PDF page Fondasi's converter found the quote on.",
   "key values of items (layanan_dasar, pribadi, kenali_potensi and so on) are Fondasi's keys, kept so the copy can be compared with Fondasi; they are not official codes and SIGRAK has not given SIGRAK-KAT codes yet.",
   "time_allocation.rows give the printed percentage range of a counsellor's working time per component and level as {min, max}; component uses the keys of service_components. SIGRAK serves SD/MI and SMP/MTs; the SMA/MA/SMK/MAK column is kept only because it is part of the printed table.",
   "English notes (note, status_note, topic, system_notes, source_note) are Fondasi's notes, copied unchanged; they are not shown to users.",
   "The SKKPD lists (standar kompetensi kemandirian peserta didik) are not in this file: see docs/data/catalogs/counselling-skkpd.json."
  ]
 },
 "definitions": [q(d, ()) | {"key": d["key"]} for d in s["definitions"]],
 "aim": q(s["tujuan"]),
 "functions": lst(s["fungsi"]),
 "service_tenets": {"doc": s["asas"]["doc"], "ref": s["asas"]["ref"],
                    "items": [{"key": i["key"], "text": i["text"]} for i in s["asas"]["items"]]},
 "principles": lst(s["prinsip"]),
 "service_components": {"doc": s["komponen_layanan"]["doc"], "ref": s["komponen_layanan"]["ref"], "items": s["komponen_layanan"]["items"]},
 "service_fields": {"doc": s["bidang_layanan"]["doc"], "ref": s["bidang_layanan"]["ref"], "items": s["bidang_layanan"]["items"]},
 "class_load": [q(x) for x in s["beban_kelas"]],
 "service_strategies": {
  "doc": sl["doc"], "ref": sl["ref"],
  "groupings": sl["by"],
  "annex_detail": {"doc": sl["lampiran_detail"]["doc"], "ref": sl["lampiran_detail"]["ref"],
                   "quote": sl["lampiran_detail"]["quote"], "page": sl["lampiran_detail"]["page"],
                   "media_quote": sl["lampiran_detail"]["media_quote"], "media_page": sl["lampiran_detail"]["media_page"]}
 },
 "management_steps": lst(s["mekanisme_pengelolaan"], "steps"),
 "problem_solving_steps": lst(s["mekanisme_penyelesaian_masalah"], "steps"),
 "programme_outline": {"doc": sp["doc"], "ref": sp["ref"], "quote": sp["quote"], "page": sp["page"],
                       "parts": sp["parts"], "programme_levels": sp["program_levels"]},
 "time_allocation": {
  "doc": aw["doc"], "ref": aw["ref"], "page": aw["page"], "note": aw["note"], "quote": aw["quote"],
  "rows": [{"component": r["komponen"],
            "percent": {lvl[k]: {"min": r[k][0], "max": r[k][1]} for k in lvl}} for r in aw["rows"]],
  "direct_service": aw["direct_service"],
  "data_horizons": aw["data_horizons"]
 },
 "activity_equivalence": {
  "doc": s["kegiatan_ekuivalensi"]["doc"], "ref": s["kegiatan_ekuivalensi"]["ref"],
  "status_note": s["kegiatan_ekuivalensi"]["status_note"],
  "items": [{k2: i[k1] for k1, k2 in (("no","no"),("kegiatan","activity"),("bukti","evidence"),("durasi","duration"),("ekuivalen","equivalent")) if k1 in i}
            for i in s["kegiatan_ekuivalensi"]["items"]]
 },
 "providers": [{"levels": p["levels"], **q(p), "annex": [q(a) for a in p["lampiran"]],
                **({"note": p["note"]} if "note" in p else {})} for p in s["penyelenggara"]],
 "responsibilities": [q(x) for x in s["tanggung_jawab"]],
 "facilities": {**q(s["sarana"]), "rooms": s["sarana"]["rooms"]},
 "workload_2025": {
  "doc": bk["doc"], "date_signed": bk["date_signed"], "date_promulgated": bk["date_promulgated"], "in_force": bk["in_force"],
  "provisions": [{k: p[k] for k in ("ref","topic","quote","note","page") if k in p} for p in bk["provisions"]]
 },
 "guru_wali": {"doc": s["guru_wali"]["doc"], "provisions": s["guru_wali"]["provisions"], "system_notes": s["guru_wali"]["system_notes"]},
 "competence_2025": {
  "doc": k25["doc"], "number": k25["number"], "date_signed": k25["date_signed"], "title": k25["title"],
  "target_groups": k25["sasaran"],
  "approach": {"quote": k25["approach"]["quote"], "page": k25["approach"]["page"], "lms": k25["approach"]["lms"],
               "on_the_job_quote": k25["approach"]["ojl_quote"], "on_the_job_page": k25["approach"]["ojl_page"]},
  "jurus": [{"no": j["no"], "key": j["key"], "label": j["label"], "outcome": j["capaian"], "outcome_page": j["capaian_page"],
             "module_doc": j["module"], "concepts": j["concepts"]} for j in k25["jurus"]]
 },
 "tiered_support": {
  "doc": db["doc"], "ref": db["ref"],
  "intro_quote": db["intro_quote"], "intro_page": db["intro_page"],
  "tiers": [{"tier": t["tier"], "label": t["label"], "who": t["who"], "examples": t["examples"],
             "collaboration": t["collaboration"], "counsellor_role": t["counsellor_role"], "parent_involvement": t["parents"]} for t in db["tiers"]],
  "collaboration_indicators": db["collaboration_indicators"],
  "serious_cases_quote": db["serious_cases_quote"], "serious_cases_page": db["serious_cases_page"],
  "referral_flow": {"source_note": db["referral_flow"]["source_note"], "mild": db["referral_flow"]["ringan"],
                    "then": db["referral_flow"]["then"], "moderate_severe": db["referral_flow"]["sedang_berat"]},
  "procedure": db["procedure"],
  "procedure_check_quote": db["procedure_check_quote"], "procedure_check_page": db["procedure_check_page"]
 },
 "skkpd": {"file": "docs/data/catalogs/counselling-skkpd.json",
           "note": "SKKPD lists from Fondasi bimbingan-konseling (instrumen.json IN-001, IN-002) are kept in their own draft file."}
}
# completeness: every top-level Fondasi section consumed
used = {"about","documents_used","definitions","tujuan","fungsi","asas","prinsip","komponen_layanan","bidang_layanan","beban_kelas",
        "strategi_layanan","mekanisme_pengelolaan","mekanisme_penyelesaian_masalah","sistematika_program","alokasi_waktu",
        "kegiatan_ekuivalensi","penyelenggara","tanggung_jawab","sarana","beban_kerja_2025","guru_wali","kompetensi_2025","dukungan_bertingkat"}
assert set(s) == used, set(s) ^ used
with open(out, "w", encoding="utf-8") as f:
    json.dump(data, f, ensure_ascii=False, indent=2); f.write("\n")
print(sha)
