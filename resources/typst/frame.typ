// The shared print frame of every SIGRAK document (D-586): paper size,
// font, the school's letterhead on the first page, the footer line with
// page numbers, and the signature block. Every text and value comes from
// data.json as a string and is set as plain text: nothing from a school
// or from Tim SIGRAK is ever read as markup or code.

// A4 or F4 (215 x 330 mm), the two papers schools print on.
#let paper-of(data) = if data.paper == "f4" {
  (width: 215mm, height: 330mm)
} else {
  (width: 210mm, height: 297mm)
}

// The footer line: fixed text, with the page number and the page count
// where the template names {halaman} and {jumlah_halaman}.
#let footer-line(data) = context {
  let current = str(counter(page).get().first())
  let total = str(counter(page).final().first())
  let parts = data.footer.map(segment => if segment.type == "text" {
    segment.value
  } else if segment.name == "halaman" {
    current
  } else if segment.name == "jumlah_halaman" {
    total
  } else {
    ""
  })
  set text(size: 8pt)
  stack(spacing: 4pt, line(length: 100%, stroke: 0.4pt), parts.join(""))
}

// The letterhead across the text width, at most 4 cm high (D-031).
#let letterhead(data) = if data.letterhead != none {
  layout(size => {
    let natural = size.width * data.letterhead.height / data.letterhead.width
    if natural > 4cm {
      align(center, image(data.letterhead.file, height: 4cm))
    } else {
      image(data.letterhead.file, width: 100%)
    }
  })
  v(6mm)
}

// One signer: the line above (place and date, or the acknowledgement),
// the title, room to sign by hand, the name and the NIP when given.
#let signer-cell(data, lead, signer) = block(breakable: false, width: 100%, align(center, stack(
  spacing: 0.65em,
  lead,
  signer.title,
  18mm,
  text(weight: "bold", signer.name),
  ..(if signer.nip == none { () } else { (data.labels.nip + " " + signer.nip,) }),
)))

// The signature block: one signer on the right; two side by side with
// the principal on the left; three with the principal centred below.
#let signature-block(data) = {
  let signers = data.signers
  let sig = data.signature
  if signers.len() == 0 { return }
  v(10mm)
  if signers.len() == 1 {
    grid(columns: (1fr, 1fr), [], signer-cell(data, sig.placeDate, signers.at(0)))
  } else if signers.len() == 2 {
    grid(
      columns: (1fr, 1fr),
      column-gutter: 10mm,
      signer-cell(data, sig.acknowledgement, signers.at(0)),
      signer-cell(data, sig.placeDate, signers.at(1)),
    )
  } else {
    grid(
      columns: (1fr, 1fr),
      column-gutter: 10mm,
      row-gutter: 8mm,
      signer-cell(data, hide(sig.placeDate), signers.at(1)),
      signer-cell(data, sig.placeDate, signers.at(2)),
      grid.cell(colspan: 2, signer-cell(data, sig.acknowledgement, signers.at(0))),
    )
  }
}

// The page set-up of a document: `#show: framed.with(data)`.
#let framed(data, body) = {
  let size = paper-of(data)
  set page(
    width: size.width,
    height: size.height,
    margin: (top: 15mm, bottom: 25mm, x: 20mm),
    footer: footer-line(data),
  )
  set text(font: data.font, size: 11pt)
  set par(justify: true)
  letterhead(data)
  body
}
