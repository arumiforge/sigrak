// The sample page of the print frame (D-586): a heading, two paragraphs
// of neutral text and the signature block, without any pupil's data.
// Every text comes from data.json.

#import "frame.typ": framed, signature-block

#let data = json("data.json")

#show: framed.with(data)

#align(center, text(size: 13pt, weight: "bold", data.sample.heading))
#v(4mm)
#for paragraph in data.sample.paragraphs {
  par(paragraph)
}
#signature-block(data)
