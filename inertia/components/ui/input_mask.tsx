import * as React from 'react'
import { Input } from '~/components/ui/input'
import { applyMask, MASKS, type MaskName } from '~/lib/input_mask'

/**
 * Input with a mask (design system, Forms: input mask for NIK, NISN,
 * NPSN, postal codes, times; studio `components/input-mask/input-mask-NN.tsx`,
 * `radix`, D-494, built there on use-mask-input). SIGRAK formats with a
 * small pattern function (`inertia/lib/input_mask.ts`): `9` digit, `A`
 * letter, `*` either, other characters inserted by the mask. A pasted
 * "3201-0123 4567.8901" keeps its digits; other characters are dropped;
 * the value never grows past the pattern. The server still validates
 * (NIK region and birth date, `docs/fondasi/web-baseline.md` §5); the
 * mask only helps typing.
 *
 *   <MaskedInput mask="nik" value={nik} onValueChange={setNik} />
 */
type MaskedInputProps = Omit<React.ComponentProps<'input'>, 'value' | 'onChange'> & {
  /** A preset (`nik`, `nisn`, `npsn`, `postalCode`, `time`) or a pattern such as "99.99". */
  mask: MaskName | (string & {})
  value: string
  onValueChange: (value: string) => void
}

function MaskedInput({ mask, value, onValueChange, inputMode, ...props }: MaskedInputProps) {
  const pattern = mask in MASKS ? MASKS[mask as MaskName] : mask
  const digitsOnly = /^[9\W]*$/.test(pattern)

  return (
    <Input
      data-slot="masked-input"
      inputMode={inputMode ?? (digitsOnly ? 'numeric' : 'text')}
      autoComplete="off"
      value={value}
      onChange={(event) => onValueChange(applyMask(pattern, event.target.value))}
      {...props}
    />
  )
}

export { MaskedInput, type MaskedInputProps }
