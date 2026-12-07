/**
 * The SIGRAK logo (direction C, lower case, isometric mark: D-515, D-516),
 * drawn inline from the final set in `ai/generated/install/img/logo/`
 * (brief `ai/prompts/004-logo.md`, Codex job J-01). Do not edit the path
 * data by hand: copy it again from those SVGs when the logo changes.
 *
 * The mark's three tones come from the `--logo-*` tokens (tokens.css), so
 * the dark theme and the always-dark console sidebar get the `-gelap`
 * colours; the word takes `currentColor` (set the text colour). Both are
 * decorative (`aria-hidden`): the caller gives the accessible name.
 */
import { cn } from '~/lib/utils'

/** Side face towards the lower right, side face towards the upper left, then the two front faces. */
const MARK = {
  sideDown:
    'M13.9456 31.0394L16.6125 29.4997C19.7794 27.6713 23.9931 28.2559 27.667 30.4602L38.667 39.4602C39.0797 39.7698 39.4499 40.0901 39.7786 40.4187C42.635 43.2751 42.3574 46.7698 39.667 49.4602C39.1593 49.9679 38.6515 50.3611 38.1438 50.6542L35.4769 52.194ZM66.3938 8.9191L69.0608 7.3793C71.1222 6.1892 73.3503 6.5266 74.6851 7.8614C75.1188 8.2951 75.4582 8.8341 75.667 9.4602C76.667 11.4602 75.667 13.4602 74.667 15.4602C68.667 25.4602 65.667 39.4602 62.667 51.4602C61.5834 55.2526 59.9128 58.1645 57.4962 59.5597L54.8293 61.0995Z',
  sideUp:
    'M13.9456 31.0394L16.6125 29.4997C19.7794 27.6713 23.9931 28.2559 27.667 30.4602L38.667 39.4602C39.0797 39.7698 39.4499 40.0901 39.7786 40.4187L37.1116 41.9585ZM66.3938 8.9191L69.0608 7.3793C71.1222 6.1892 73.3503 6.5266 74.6851 7.8614L72.0182 9.4011Z',
  front: [
    'M11 34C14 29 20 29 25 32L36 41C40 44 40 48 37 51C34 54 31 53 28 51L13 43C9 41 8 37 11 34Z',
    'M47 61C43 60 41 56 43 50C49 33 53 23 65 10C68 7 72 8 73 11C74 13 73 15 72 17C66 27 63 41 60 53C58 60 54 64 47 61Z',
  ],
}

/** The lower-case wordmark "sigrak" (Plus Jakarta Sans 700, outlined). */
const WORD = [
  'M268 12Q181 12 116 -30Q52 -71 28 -142L126 -188Q147 -143 185 -117Q222 -91 268 -91Q304 -91 324 -107Q346 -122 346 -149Q346 -165 337 -176Q328 -186 314 -194Q300 -201 282 -206L194 -231Q125 -250 90 -292Q54 -333 54 -389Q54 -439 80 -476Q105 -514 151 -535Q196 -556 254 -556Q332 -556 391 -518Q450 -482 474 -415L375 -368Q361 -405 328 -427Q295 -448 254 -448Q221 -448 202 -434Q182 -419 182 -394Q182 -380 190 -369Q198 -358 213 -351Q228 -344 246 -338L334 -312Q401 -292 437 -252Q474 -212 474 -154Q474 -104 448 -67Q422 -30 376 -9Q330 12 268 12Z',
  'M558 0V-544H689V0ZM558 -605V-745H689V-605Z',
  'M1051 220Q990 220 938 200Q886 180 848 144Q811 109 794 61L916 15Q928 53 964 76Q999 100 1050 100Q1090 100 1121 85Q1152 70 1169 42Q1186 13 1186 -27V-150L1210 -121Q1182 -72 1136 -47Q1089 -22 1028 -22Q953 -22 893 -57Q833 -92 799 -153Q764 -214 764 -290Q764 -367 799 -427Q833 -486 892 -521Q951 -556 1026 -556Q1087 -556 1133 -530Q1180 -505 1210 -456L1193 -424V-544H1317V-27Q1317 44 1283 100Q1248 156 1188 188Q1129 220 1051 220ZM1045 -143Q1087 -143 1118 -162Q1150 -180 1168 -213Q1186 -246 1186 -288Q1186 -331 1167 -364Q1149 -398 1118 -416Q1086 -436 1045 -436Q1004 -436 971 -416Q938 -398 919 -364Q901 -331 901 -288Q901 -247 919 -214Q938 -181 970 -162Q1003 -143 1045 -143Z',
  'M1416 0V-544H1539V-423L1529 -441Q1548 -502 1588 -526Q1629 -550 1686 -550H1718V-434H1671Q1615 -434 1581 -399Q1547 -365 1547 -303V0Z',
  'M1922 12Q1865 12 1823 -7Q1780 -26 1758 -61Q1734 -96 1734 -144Q1734 -189 1755 -224Q1775 -260 1817 -284Q1859 -308 1923 -318L2100 -347V-247L1948 -220Q1909 -214 1890 -196Q1871 -178 1871 -149Q1871 -121 1892 -104Q1914 -88 1946 -88Q1987 -88 2018 -105Q2050 -123 2067 -154Q2084 -184 2084 -222V-362Q2084 -397 2057 -420Q2030 -444 1985 -444Q1942 -444 1910 -421Q1878 -398 1863 -362L1756 -414Q1772 -457 1806 -488Q1841 -520 1888 -538Q1935 -556 1990 -556Q2056 -556 2108 -531Q2159 -506 2187 -463Q2216 -420 2216 -362V0H2092V-93L2120 -94Q2099 -60 2070 -36Q2040 -12 2004 0Q1967 12 1922 12Z',
  'M2310 0V-757H2441V-261L2391 -276L2647 -544H2810L2609 -325L2814 0H2664L2486 -282L2564 -298L2400 -122L2441 -202V0Z',
]

function MarkPaths() {
  return (
    <>
      <path d={MARK.sideDown} fill="var(--logo-side-down)" />
      <path d={MARK.sideUp} fill="var(--logo-side-up)" />
      {MARK.front.map((d) => (
        <path key={d} d={d} fill="var(--logo-front)" />
      ))}
    </>
  )
}

/** The isometric mark alone (square). */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="-0.2 -2.3 67.4 67.4"
      aria-hidden
      focusable="false"
      className={cn('shrink-0', className)}
    >
      <g transform="translate(-9.26 -3.02)">
        <MarkPaths />
      </g>
    </svg>
  )
}

/** The horizontal lockup: mark and the word "sigrak" (about 3.7 : 1). */
export function LogoLockup({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="-0.2 -1.7 205.2 55.7"
      aria-hidden
      focusable="false"
      className={cn('shrink-0', className)}
    >
      <g transform="translate(-9.26 -8.19)">
        <MarkPaths />
      </g>
      <g transform="translate(80.98 36.45) scale(0.0429887)" fill="currentColor">
        {WORD.map((d) => (
          <path key={d} d={d} />
        ))}
      </g>
    </svg>
  )
}
