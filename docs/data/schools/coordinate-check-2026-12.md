# School coordinate check against Fondasi `sekolah` (2026-12)

Task RS-69, D-549, F-036. Status: draft for the owner. Nothing in `docs/data/schools/*.json` was changed.

## Result in short

- All 2,167 SIGRAK schools (SD and MI) match a Fondasi unit by NPSN, in the same regency. No school is missing on
  either side.
- 2,136 pairs are identical, 3 differ by less than 100 m, none by 100 m to 1 km, and 7 differ by more than 1 km.
- Fondasi flags 3 SIGRAK points outside their regency (2 in other provinces, 1 at sea). SIGRAK has the same pair
  for all 3.
- Fondasi has no pair (`nol`, the page prints 0) for 2 Pati schools that have a pair in SIGRAK.
- No clear error (lost sign, swapped latitude and longitude) was found, so no fix is proposed.

## Sources

| Side | File | Version | Fields |
|---|---|---|---|
| SIGRAK | `docs/data/schools/pati.json`, `kudus.json`, `jepara.json` | fetched 2026-11-03 (Kemendikdasmen referensi, Dikdas lists) | `npsn`, `latitude`, `longitude` |
| Fondasi | `data/sekolah/jawa-tengah.json.gz` at commit `b68fd7f` | `sekolah` 2026-11-27 (detail pages crawled 2026-11-26), SHA-256 `29179a095bde585ec265dfbd9a3ca6f829495d632a6568f40f14dac882c5e013` (matches its `SHA256SUMS`) | `npsn`, `lintang`, `bujur`, `koordinat_cek`, `koordinat_perbaikan`, `koordinat_sama` |
| Fondasi | `data/sekolah/manifest.json` | same, SHA-256 `da88fd6f70f133783e0385babd7255c76593261e78e4de5f59a39e62c7ad9f79` | `coordinate_errata`, `coordinates.default_pairs` |
| Fondasi | `data/batas-wilayah/kecamatan/33.*.geojson.gz`, `desa/33.17–33.20.geojson.gz` | `batas-wilayah` 2026-06-15 (BIG) | district and village polygons, used only for SIGRAK's own checks |

## Method

1. Read the three SIGRAK files and the Fondasi Jawa Tengah file (read-only clone, nothing written there).
2. Matched each SIGRAK school to Fondasi by NPSN. Compared the regency (Pati 33.18, Kudus 33.19, Jepara 33.20).
   For "missing in SIGRAK", took the Fondasi units of form SD or MI with that regency code. SIGRAK holds only SD
   and MI, so Fondasi's other forms (PKBM, SLB, one SDTK in Jepara) are out of scope.
3. Distance: haversine on the WGS 84 mean radius. "Identical" means the same pair, or Fondasi's 7-decimal pair
   rounds to SIGRAK's 4-decimal pair (SIGRAK stores some pairs with 4 decimals, about 11 m). Other pairs fall into
   less than 100 m, 100 m to 1 km, or more than 1 km.
4. Took Fondasi's own flags as they are: `koordinat_cek` other than `kabupaten`, any `koordinat_perbaikan`, and any
   NPSN in `coordinate_errata`.
5. Own checks on every SIGRAK pair, using the BIG polygons (point in polygon):
   - is the point inside its regency, and if not, how far outside;
   - is the point inside the district (and, for the listed rows, the village) the record names;
   - clear-error test as in F-036: positive latitude, longitude outside 95–141, and whether flipping the latitude
     sign, swapping the pair, or both would put a point that lies outside its regency inside it;
   - is the pair one of Fondasi's default pairs (`coordinates.default_pairs`).
6. The scripts ran with `python3 -I` from the session scratchpad. They are not part of the repository.

## Counts per regency

| | Pati | Kudus | Jepara | Total |
|---|---:|---:|---:|---:|
| SIGRAK schools | 825 | 570 | 772 | 2,167 |
| Fondasi SD and MI in the regency | 825 | 570 | 772 | 2,167 |
| Matched by NPSN | 825 | 570 | 772 | 2,167 |
| Matched, but Fondasi puts the unit in another regency | 0 | 0 | 0 | 0 |
| In SIGRAK only | 0 | 0 | 0 | 0 |
| In Fondasi only | 0 | 0 | 0 | 0 |
| Identical pair | 810 | 563 | 763 | 2,136 |
| Difference under 100 m | 1 | 1 | 1 | 3 |
| Difference 100 m to 1 km | 0 | 0 | 0 | 0 |
| Difference over 1 km | 6 | 0 | 1 | 7 |
| No pair on both sides (Fondasi `nol`) | 6 | 6 | 7 | 19 |
| Fondasi null, SIGRAK has a pair (Fondasi `nol`) | 2 | 0 | 0 | 2 |
| SIGRAK null, Fondasi has a pair | 0 | 0 | 0 | 0 |
| Fondasi flags the point outside the regency (`provinsi`, `luar_provinsi`) | 2 | 1 | 0 | 3 |
| Fondasi corrected the pair (`koordinat_perbaikan`, errata) | 0 | 0 | 0 | 0 |
| Fondasi pair shared with another unit (`koordinat_sama` > 1) | 13 | 5 | 13 | 31 |
| SIGRAK pair is a Fondasi default pair | 0 | 0 | 0 | 0 |

The three differences under 100 m are 23 m (Pati 20340698), 70 m (Kudus 60712374) and 20 m (Jepara 20318484).
Fondasi has more decimals there, so the source page probably got a more precise pair after SIGRAK's fetch.

## Differences over 1 km and points Fondasi flags

"Point in" names the BIG village that holds the point. All points in the first seven rows lie in the district the
record names, and Fondasi checks all of them as `kabupaten`.

| NPSN | Name | Village in record | SIGRAK pair | Point in | Fondasi pair | Point in | Distance | Fondasi flag |
|---|---|---|---|---|---|---|---:|---|
| 20316548 | SD Negeri Srikaton 02 (Pati, Jaken) | Srikaton | -6.7797, 111.2418 | Srikaton | -6.8455, 111.2431 | Ronggo | 7.32 km | `kabupaten` |
| 20316673 | SD NEGERI TAMBAHARJO 02 (Pati, Tambakromo) | Tambaharjo | -6.8676, 111.0656 | Karangwono | -6.8839147, 111.005563 | Tambaharjo | 6.87 km | `kabupaten` |
| 20316612 | SD NEGERI TERTEG 01 (Pati, Pucakwangi) | Terteg | -6.8194, 111.2198 | Terteg | -6.8357, 111.1698 | Puncakwangi | 5.81 km | `kabupaten` |
| 20317068 | SD NEGERI JONGSO (Pati, Sukolilo) | Wotan | -6.8731, 110.8891 | Wotan | -6.9197, 110.8892 | Wotan | 5.18 km | `kabupaten` |
| 20319021 | SD NEGERI 1 KELET (Jepara, Keling) | Kelet | -6.5022, 110.9059 | Kelet | -6.5424, 110.9063 | Damarwulan | 4.47 km | `kabupaten` |
| 20317142 | SD ISLAM MIFTAHUL FALAH (Pati, Margoyoso) | Margoyoso | -6.5912, 111.0667 | Margoyoso | -6.6245, 111.0662 | Sidomukti | 3.70 km | `kabupaten` |
| 20317233 | SD NEGERI WATESHAJI 01 (Pati, Pucakwangi) | Wateshaji | -6.9157, 111.1321 | Wateshaji | -6.8998, 111.1514 | Lumbungmas | 2.77 km | `kabupaten` |
| 70011327 | SDIT KHADIJAH JAKENAN (Pati, Jakenan) | Tanjungsari | -7.0348, 107.5624 | outside Jawa Tengah (Jawa Barat, Bandung area), 358 km from Pati | same | same | 0 | `luar_provinsi` |
| 75915716 | MI TERPADU MIFTAHUL HUDA (Pati, Gabus) | Sugihrejo | -7.71193, 111.47494 | outside Jawa Tengah (Jawa Timur, Madiun area), 93 km from Pati | same | same | 0 | `luar_provinsi` |
| 20317645 | SD 6 KLUMPIT (Kudus, Gebog) | Klumpit | -6.4556, 110.4925 | at sea north-west of Jepara, 45 km from Kudus | same | same | 0 | `provinsi` |
| 20317225 | SD NEGERI PUNCEL 03 (Pati, Dukuhseti) | Puncel | -6.482, 110.9833 | Wedusan | null | – | – | `nol` |
| 20340709 | SD NEGERI TOMPOMULYO 02 (Pati, Batangan) | Tompomulyo | -6.7406, 111.21 | Tompomulyo | null | – | – | `nol` |

Reading the over-1 km rows: in five of the seven, SIGRAK's point lies in the school's own village and Fondasi's does
not (Srikaton 02, Terteg 01, Kelet 1, Miftahul Falah, Wateshaji 01). In one, Fondasi's point is in the village and
SIGRAK's is not (Tambaharjo 02). In one, both points lie in the village (Jongso). The source page itself changed
between 2026-11-03 and 2026-11-26. Being inside the village shows a pair is plausible, but does not prove it is right.

## Other findings (no action proposed)

- 30 SIGRAK points lie in another district of the same regency than the record names: 12 in Pati, 4 in Kudus, 14 in
  Jepara. All are identical to Fondasi or within 100 m, and Fondasi checks them as `kabupaten`. Several MI schools
  sit near a district border.
- 3 identical points lie just across a regency border, within Fondasi's 5 km margin (`kabupaten`):
  - 60712138 MI AL ASY`ARI (Pati), 30 m inside Rembang;
  - 20317976 SD 2 BLIMBING KIDUL (Kudus), on the Jepara border;
  - 60712398 MIS NU MUSTAFIDIN (Kudus), 50 m inside Jepara.
- 31 SIGRAK pairs are shared with another unit (Fondasi `koordinat_sama` 2 to 4). In SIGRAK itself, Pati 60712243
  MI AL HIDAYAH PRAWOTO and 60712250 MI AL MU`MIN have the same pair. The other unit is often a TK or RA on the same
  site, so a shared pair is not an error.

## Clear errors

None. No SIGRAK pair has a positive latitude or a longitude outside Indonesia. For the 3 points outside their
regency, neither flipping the latitude sign nor swapping the pair (nor both) puts the point in its regency. Fondasi
also applied no `koordinat_perbaikan` and lists no `coordinate_errata` for these 2,167 NPSNs. `docs/data/schools/`
stays as it is (D-549).

## For the owner

D-549: SIGRAK keeps its own pairs. Nothing is replaced. Please decide on these points.

1. Seven schools differ by more than 1 km (table above). Choose per school: keep SIGRAK's pair, take Fondasi's newer
   pair, or ask the school. The village test favours SIGRAK in five cases and Fondasi in one (Tambaharjo 02).
2. Three schools have a pair far outside their regency, the same in both sources: 70011327, 75915716, 20317645. The
   app could show them without a map point until the school confirms the location, as Fondasi does with flags.
3. Two Pati schools (20317225, 20340709) now print 0 on the source page. SIGRAK still has a pair. The Puncel 03 pair
   lies in the neighbouring village Wedusan.
4. When the school list is refreshed, a pair from a newer fetch can replace an old one through a normal PR with
   this kind of check.
