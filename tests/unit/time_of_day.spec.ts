import { test } from '@japa/runner'

/**
 * The 24-hour time control (RS-83 part b): what people may type, what
 * the server gets (`HH:MM`) and what the field shows (`HH.MM`). The
 * inertia/ module is loaded at run time (separate TypeScript project).
 */
const time = (await import(`../../inertia/${'lib/time_of_day.ts'}`)) as {
  parseTimeOfDay: (input: string) => string | null
  timeOfDayText: (value: string) => string
  tidyTimeOfDay: (input: string) => string
}

test.group('Time of day', () => {
  test('dots, colons and bare digits read as HH:MM', ({ assert }) => {
    assert.equal(time.parseTimeOfDay('07.30'), '07:30')
    assert.equal(time.parseTimeOfDay('07:30'), '07:30')
    assert.equal(time.parseTimeOfDay(' 7.30 '), '07:30')
    assert.equal(time.parseTimeOfDay('730'), '07:30')
    assert.equal(time.parseTimeOfDay('2359'), '23:59')
    assert.equal(time.parseTimeOfDay('00.00'), '00:00')
  })

  test('a time outside 24 hours is refused', ({ assert }) => {
    for (const bad of ['24.00', '12.60', '7.5', '12345', '', 'pagi', '07-30']) {
      assert.isNull(time.parseTimeOfDay(bad), bad)
    }
  })

  test('the field shows HH.MM', ({ assert }) => {
    assert.equal(time.timeOfDayText('07:30'), '07.30')
    assert.equal(time.tidyTimeOfDay('730'), '07.30')
    assert.equal(time.tidyTimeOfDay('25.00'), '25.00')
  })
})
