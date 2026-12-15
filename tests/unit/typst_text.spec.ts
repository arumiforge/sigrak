import { test } from '@japa/runner'
import { typstText } from '#services/i18n/typst_text'

/**
 * `typstText` (RS-75 part c, D-581): a text override or a user's value
 * in a generated PDF reads as the same characters, never as Typst
 * markup. Checked against the Typst binary while writing it; these pin
 * the escapes.
 */
test.group('i18n | typstText', () => {
  test('leaves plain Indonesian text as it is', ({ assert }) => {
    assert.equal(typstText('Guru kelas'), 'Guru kelas')
    assert.equal(typstText('Wali Kelas 7A'), 'Wali Kelas 7A')
  })

  test('escapes code, math, markup and comments', ({ assert }) => {
    assert.equal(typstText('#set page(fill: red)'), '\\#set page\\(fill\\: red\\)')
    assert.equal(typstText('$x^2$'), '\\$x\\^2\\$')
    assert.equal(typstText('*tebal* _miring_ `kode`'), '\\*tebal\\* \\_miring\\_ \\`kode\\`')
    assert.equal(typstText('<label> @ref'), '\\<label\\> \\@ref')
    assert.equal(typstText('[isi] {kode}'), '\\[isi\\] \\{kode\\}')
    assert.equal(typstText('// komentar /* blok */'), '\\/\\/ komentar \\/\\* blok \\*\\/')
  })

  test('a line never starts a heading, list or term', ({ assert }) => {
    assert.equal(typstText('= Judul'), '\\= Judul')
    assert.equal(typstText('- satu\n+ dua'), '\\- satu\n\\+ dua')
    assert.equal(typstText('1. pertama'), '1\\. pertama')
    assert.equal(typstText('/ istilah: arti'), '\\/ istilah\\: arti')
  })

  test('a backslash is kept, so it starts no escape of its own', ({ assert }) => {
    assert.equal(typstText('\\u{41}'), '\\\\u\\{41\\}')
    assert.equal(typstText('a\\'), 'a\\\\')
  })

  test('smart quotes, dashes and ellipses stay as typed', ({ assert }) => {
    assert.equal(typstText(`"kutip" 'tunggal'`), `\\"kutip\\" \\'tunggal\\'`)
    assert.equal(typstText('-- ... ~'), '\\-\\- \\.\\.\\. \\~')
  })

  test('drops control characters but keeps line ends and tabs', ({ assert }) => {
    assert.equal(typstText('a\u0000b\u001Bc\u007F'), 'abc')
    assert.equal(typstText('a\r\nb\rc\td'), 'a\nb\nc\td')
  })
})
