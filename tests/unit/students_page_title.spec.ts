import { readFileSync } from 'node:fs'
import { test } from '@japa/runner'
import ts from 'typescript'

/**
 * The tab title of a page about a pupil stays in the browser's history,
 * so it is the same words for every pupil and never holds a name (D-694).
 * `PageHeader` falls back to its `title`, the pupil's name, when
 * `headTitle` is missing.
 */
const PAGES = [
  'inertia/pages/students/show.tsx',
  'inertia/pages/students/movements/index.tsx',
  'inertia/pages/students/movements/show.tsx',
  'inertia/pages/students/movements/form.tsx',
]

/** Every `<PageHeader>` and `<Head>` of a page that could put pupil data in the tab title. */
function tabTitleProblems(code: string, messages: Record<string, unknown>): string[] {
  const source = ts.createSourceFile(
    'page.tsx',
    code,
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.TSX
  )
  const problems: string[] = []
  let headers = 0

  const visit = (node: ts.Node) => {
    if (ts.isJsxSelfClosingElement(node) || ts.isJsxOpeningElement(node)) {
      const tag = node.tagName.getText(source)
      if (tag === 'Head') problems.push('sets the title past PageHeader')
      if (tag === 'PageHeader') {
        headers++
        const problem = headTitleProblem(node.attributes)
        if (problem) problems.push(problem)
      }
    }
    node.forEachChild(visit)
  }

  const headTitleProblem = (attributes: ts.JsxAttributes) => {
    const attribute = attributes.properties.find(
      (item): item is ts.JsxAttribute =>
        ts.isJsxAttribute(item) && item.name.getText(source) === 'headTitle'
    )
    if (!attribute) return 'headTitle is missing'
    const value =
      attribute.initializer && ts.isJsxExpression(attribute.initializer)
        ? attribute.initializer.expression
        : undefined
    // Only t('key'), without values to fill in.
    if (
      !value ||
      !ts.isCallExpression(value) ||
      value.expression.getText(source) !== 't' ||
      value.arguments.length !== 1 ||
      !ts.isStringLiteral(value.arguments[0])
    ) {
      return "headTitle is not a plain t('key')"
    }
    const text = value.arguments[0].text
      .split('.')
      .reduce<unknown>((at, part) => (at as Record<string, unknown> | undefined)?.[part], messages)
    if (typeof text !== 'string' || text === '') return 'headTitle has no text'
    return text.includes('{') ? 'the headTitle text has a placeholder' : null
  }

  visit(source)
  if (headers === 0) problems.push('no PageHeader')
  return problems
}

test.group('Students | tab title of the pages about a pupil', () => {
  test('{$self} has fixed text, never the name of the pupil')
    .with(PAGES)
    .run(({ assert }, page) => {
      const messages = {
        students: JSON.parse(readFileSync('resources/lang/id/students.json', 'utf8')),
      }
      assert.deepEqual(tabTitleProblems(readFileSync(page, 'utf8'), messages), [])
    })

  test('the check sees a missing title and one built from the pupil', ({ assert }) => {
    const messages = { page: { fixed: 'Detail murid', named: 'Murid {name}' } }
    const check = (header: string) => tabTitleProblems(`const page = <>${header}</>`, messages)

    assert.deepEqual(check(`<PageHeader title={student.name} headTitle={t('page.fixed')} />`), [])
    for (const wrong of [
      '<PageHeader title={student.name} />',
      '<PageHeader title={student.name} headTitle={student.name} />',
      '<PageHeader title={student.name} headTitle={`Murid ${student.name}`} />',
      `<PageHeader title={student.name} headTitle={t('page.fixed') + student.name} />`,
      `<PageHeader title={student.name} headTitle={t('page.named', { name: student.name })} />`,
      `<PageHeader title={student.name} headTitle={t('page.named')} />`,
      `<PageHeader title={student.name} headTitle={t('page.gone')} />`,
      `<PageHeader title={student.name} headTitle={t('page.fixed')} /><Head title={student.name} />`,
      '<h1>{student.name}</h1>',
    ]) {
      assert.lengthOf(check(wrong), 1, wrong)
    }
  })
})
