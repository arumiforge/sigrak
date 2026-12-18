import vine from '@vinejs/vine'

/**
 * Sign-in with email and password (admin.).
 */
export const emailLoginValidator = vine.create({
  email: vine.string().trim().toLowerCase().email().maxLength(254),
  password: vine.string().minLength(1).maxLength(200),
})

/**
 * Sign-in on app.: one field takes an email or a username (D-681). A
 * value with `@` is looked up as an email, anything else as a username
 * (User.findForAuth); both are case-insensitive.
 */
export const schoolLoginValidator = vine.create({
  login: vine.string().trim().toLowerCase().minLength(1).maxLength(254),
  password: vine.string().minLength(1).maxLength(200),
})

/**
 * Sign-in with an exam card (ujian.).
 */
export const examCardLoginValidator = vine.create({
  username: vine.string().trim().minLength(1).maxLength(32),
  password: vine.string().minLength(1).maxLength(64),
})
