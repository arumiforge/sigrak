import { test } from '@japa/runner'
import {
  formatPhone,
  formatPhoneInput,
  maskPhone,
  normalizeWhatsApp,
  whatsAppUrl,
} from '#accounts/phone'

/** WhatsApp numbers (D-502, docs/fondasi/web-baseline.md §5). */
test.group('WhatsApp numbers', () => {
  test('08…, 628… and +628… with spaces or hyphens become +628…', ({ assert }) => {
    for (const input of [
      '081200000001',
      '0812-0000-0001',
      '0812 0000 0001',
      '6281200000001',
      '+62 812-0000-0001',
      '+62 (812) 0000.0001',
    ]) {
      assert.equal(normalizeWhatsApp(input), '+6281200000001', input)
    }
    // 10 to 13 digits written with the leading 0.
    assert.equal(normalizeWhatsApp('0812000001'), '+62812000001')
    assert.equal(normalizeWhatsApp('0812000000001'), '+62812000000001')
  })

  test('landlines, foreign, short, long and non-numeric input are refused', ({ assert }) => {
    for (const input of [
      '0212345678',
      '+15550100',
      '12345',
      '081200001',
      '08120000000001',
      'nomor saya',
      '0812-abcd-0001',
      '',
    ]) {
      assert.isNull(normalizeWhatsApp(input), input)
    }
  })

  test('shown as 0812-3456-7890, masked as 0812-****-7890 in lists', ({ assert }) => {
    assert.equal(formatPhone('+6281200000001'), '0812-0000-0001')
    assert.equal(maskPhone('+6281200000001'), '0812-****-0001')
    assert.equal(maskPhone('+62812000000001'), '0812-*****-0001')
    assert.equal(whatsAppUrl('+6281200000001'), 'https://wa.me/6281200000001')
    assert.isNull(formatPhone(null))
    assert.isNull(maskPhone(null))
  })

  test('the phone input groups as people type: 0812-3456-7890 (UX-02)', ({ assert }) => {
    assert.equal(formatPhoneInput('081234567890'), '0812-3456-7890')
    assert.equal(formatPhoneInput('0812345'), '0812-345')
    assert.equal(formatPhoneInput('0812'), '0812')
    assert.equal(formatPhoneInput('0812-'), '0812')
    assert.equal(formatPhoneInput('+62 812-3456-7890'), '0812-3456-7890')
    assert.equal(formatPhoneInput('6281234567890'), '0812-3456-7890')
    assert.equal(formatPhoneInput('81234567890'), '0812-3456-7890')
    assert.equal(formatPhoneInput('0812 3456 7890 123'), '0812-3456-78901')
    assert.equal(formatPhoneInput('abc'), '')
    // What the input shows is what the server accepts.
    assert.equal(normalizeWhatsApp(formatPhoneInput('+62 812 3456 7890')), '+6281234567890')
  })
})
