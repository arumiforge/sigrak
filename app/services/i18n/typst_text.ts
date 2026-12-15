/**
 * Plain text as Typst markup content (RS-75 part c, D-581): a text from
 * the lang files, a text override or a user's value reads as the same
 * characters in a generated PDF and never as markup, a function call,
 * math, a label or a comment.
 *
 * Every character with a meaning in Typst markup gets a backslash (in
 * markup a backslash before any non-space character is that character).
 * Control characters other than a line end and a tab are dropped; line
 * ends read as Typst reads them in markup (one is a space, a blank line
 * starts a new paragraph), never as a list, a heading or a term. For
 * markup content only: a value inside a Typst string literal (`"..."`)
 * needs the string escapes instead, and is not what this is for.
 */
const MARKUP = /[\\#$*_`<>@[\]{}~/=\-+"'.:;,!?|&^%()]/g

// eslint-disable-next-line no-control-regex
const CONTROL = /[\u0000-\u0008\u000B-\u001F\u007F]/g

export function typstText(value: string): string {
  return value
    .replace(/\r\n?/g, '\n')
    .replace(CONTROL, '')
    .replace(MARKUP, (character) => `\\${character}`)
}
