/**
 * What a stored file is for. The purpose alone picks the disk, so a
 * caller can never send a file with pupils' personal data to R2 (D-484,
 * Fondasi F-006): every purpose with `personalData: true` lives on the
 * `private` disk (the bucket in Indonesia in production), whatever the
 * public disk's settings say.
 *
 * Add a purpose here before storing a new kind of file. When in doubt
 * whether a file can hold a pupil's name, NISN, photo or answers, mark
 * it personal.
 */
export const storagePurposes = {
  /** Assessment evidence: pupils' work, photos, scores. */
  evidence: { personalData: true, folder: 'evidence', publicRead: false },
  /** Uploaded import files (class lists, scores). */
  import: { personalData: true, folder: 'imports', publicRead: false },
  /** Generated exports and PDFs that can list pupils. */
  export: { personalData: true, folder: 'exports', publicRead: false },
  /** Files attached to a help request: anything can be in them. */
  help_attachment: { personalData: true, folder: 'help', publicRead: false },
  /** Images in public Kabar posts (no personal data, D-435). */
  announcement_image: { personalData: false, folder: 'kabar', publicRead: true },
  /** Generated assets without personal data (covers, templates, previews). */
  generated_asset: { personalData: false, folder: 'assets', publicRead: false },
  /**
   * A school's letterhead image (D-031, D-586): no personal data, but only
   * the school's own members see it, so it stays on the private disk.
   * Named by its sha256 (`putNamedFile`).
   */
  letterhead: { personalData: false, folder: 'letterheads', publicRead: false, privateDisk: true },
} as const satisfies Record<
  string,
  { personalData: boolean; folder: string; publicRead: boolean; privateDisk?: boolean }
>

export type StoragePurpose = keyof typeof storagePurposes

export type DiskName = 'private' | 'public'

export const STORAGE_PURPOSES = Object.keys(storagePurposes) as StoragePurpose[]

export function isStoragePurpose(value: unknown): value is StoragePurpose {
  return typeof value === 'string' && Object.hasOwn(storagePurposes, value)
}

/** The disk of a purpose: personal data always `private`, and a purpose kept private by choice. */
export function diskOf(purpose: StoragePurpose): DiskName {
  const entry: { personalData: boolean; privateDisk?: boolean } = storagePurposes[purpose]
  return entry.personalData || entry.privateDisk ? 'private' : 'public'
}

/**
 * A publicly readable purpose must be one without personal data; checked
 * once at load so a wrong edit above fails every test and every boot.
 */
for (const [name, purpose] of Object.entries(storagePurposes)) {
  if (purpose.personalData && purpose.publicRead) {
    throw new Error(`Storage purpose "${name}" holds personal data and cannot be public`)
  }
}
