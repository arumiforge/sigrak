import { useState } from 'react'
import { Form, Link } from '@inertiajs/react'
import { ConfirmAction } from '~/components/patterns/confirm_dialog'
import { EmptyState } from '~/components/patterns/empty_state'
import { PageHeader } from '~/components/patterns/page_header'
import { Section } from '~/components/section'
import { TextField } from '~/components/text_field'
import { Button } from '~/components/ui/button'
import { Icon } from '~/components/icon'
import {
  ArtBranchSelect,
  Select,
  gradeOptions,
  teacherOptions,
  type TeacherChoice,
} from '~/components/school_year/fields'
import { useT } from '~/lib/i18n'
import { useLevelTerms } from '~/lib/level_terms'

type Props = {
  schoolClass: {
    publicId: string
    name: string
    grade: number
    artBranch: string | null
    homeroom: TeacherChoice
  }
  year: { publicId: string; name: string; closed: boolean }
  subjects: {
    code: string
    name: string
    defaultTeacher: 'class_teacher' | 'subject_teacher'
    religion: string | null
    taught: boolean
    teacher: TeacherChoice
  }[]
  teachers: { publicId: string; name: string }[]
  artBranchesByGrade: Record<string, { artBranch: string; hasTopics: boolean }[]>
  /** The grades of the school's level (D-618). */
  grades: number[]
  levelTerms: { homeroomTeacherTerm: string }
}

/**
 * /kelas/{class} (operator, D-241): the class's name, grade, Seni dan
 * Budaya branch (D-458, D-464) and guru kelas / wali kelas (D-383), and
 * the teacher of every subject the class takes (D-032, D-240). A
 * subject without a teacher has none yet; a row for a subject no longer
 * taught stays until the operator clears it.
 */
export default function ClassPage({
  schoolClass,
  year,
  subjects,
  teachers,
  artBranchesByGrade,
  grades,
  levelTerms,
}: Props) {
  const t = useT()
  const terms = useLevelTerms(levelTerms)
  const [grade, setGrade] = useState(String(schoolClass.grade))
  const readOnly = year.closed
  const missing = subjects.filter((subject) => subject.taught && !subject.teacher).length

  return (
    <>
      <PageHeader
        title={t('classes.class.title', { name: schoolClass.name })}
        description={t('classes.class.subtitle', { grade: schoolClass.grade, year: year.name })}
        back={{
          href: `/kelas?tahun=${year.publicId}`,
          label: t('classes.class.back', { year: year.name }),
        }}
        actions={
          <Button asChild variant="outline">
            <Link href={`/kelas/${schoolClass.publicId}/jadwal`} prefetch>
              <Icon name="timetable" />
              {t('classes.class.timetable_link')}
            </Link>
          </Button>
        }
      >
        {readOnly && (
          <p className="mt-3 rounded-md border border-warning/35 bg-warning-soft p-3 text-sm">
            {t('classes.years.closed_note')}
          </p>
        )}
      </PageHeader>

      <div className="grid gap-4 lg:grid-cols-[2fr_3fr]">
        <div className="space-y-4 self-start">
          <Section title={t('classes.class.details_title')}>
            <Form
              action={`/kelas/${schoolClass.publicId}/ubah`}
              method="post"
              options={{ preserveScroll: true }}
              className="space-y-4"
            >
              {({ errors, processing }) => (
                <>
                  <TextField
                    label={t('classes.fields.class_name')}
                    name="class_name"
                    required
                    maxLength={20}
                    autoComplete="off"
                    disabled={readOnly}
                    defaultValue={schoolClass.name}
                    error={errors.class_name}
                  />
                  <Select
                    label={t('classes.fields.grade')}
                    name="grade"
                    value={grade}
                    onChange={setGrade}
                    disabled={readOnly}
                    options={gradeOptions(t, grades)}
                    error={errors.grade}
                    hint={
                      grade !== String(schoolClass.grade)
                        ? t('classes.class.grade_hint')
                        : undefined
                    }
                  />
                  <ArtBranchSelect
                    options={artBranchesByGrade[grade] ?? []}
                    defaultValue={schoolClass.artBranch}
                    disabled={readOnly}
                    error={errors.art_branch}
                  />
                  <Select
                    label={terms.homeroom_teacher}
                    name="homeroom"
                    defaultValue={schoolClass.homeroom?.value ?? ''}
                    disabled={readOnly}
                    options={teacherOptions(
                      t,
                      teachers,
                      schoolClass.homeroom,
                      t('classes.homeroom_none', terms)
                    )}
                    error={errors.homeroom}
                    hint={
                      teachers.length === 0
                        ? t('classes.no_teachers')
                        : t('classes.homeroom_hint', terms)
                    }
                  />
                  {!readOnly && (
                    <Button type="submit" disabled={processing}>
                      {processing ? t('common.status.saving') : t('common.actions.save')}
                    </Button>
                  )}
                </>
              )}
            </Form>
          </Section>

          {!readOnly && (
            <Section title={t('classes.class.delete_title')}>
              <p className="text-sm text-muted-foreground">{t('classes.class.delete_body')}</p>
              <ConfirmAction
                action={`/kelas/${schoolClass.publicId}/hapus`}
                preserveScroll={false}
                className="mt-3"
                icon={<Icon name="delete" />}
                label={t('classes.class.delete_action')}
                title={t('classes.class.delete_confirm', { name: schoolClass.name })}
                description={t('classes.class.delete_body')}
                confirmLabel={t('classes.class.delete_action')}
              />
            </Section>
          )}
        </div>

        <Section
          title={t('classes.assignments.title')}
          description={
            subjects.length === 0
              ? undefined
              : missing === 0
                ? t('classes.assignments.all_set')
                : t('classes.assignments.missing', { count: missing })
          }
        >
          {subjects.length === 0 ? (
            <EmptyState compact description={t('classes.assignments.no_subjects')} />
          ) : (
            <Form
              action={`/kelas/${schoolClass.publicId}/guru-mapel`}
              method="post"
              options={{ preserveScroll: true }}
              className="space-y-4"
            >
              {({ errors, processing }) => (
                <>
                  <ul className="divide-y">
                    {subjects.map((subject) => (
                      <li
                        key={subject.code}
                        className="grid gap-2 py-3 sm:grid-cols-[1fr_16rem] sm:items-center"
                        data-testid="assignment-row"
                      >
                        <div className="min-w-0">
                          <p className="font-semibold">{subject.name}</p>
                          <p className="text-xs text-muted-foreground">
                            {!subject.taught
                              ? t('classes.assignments.not_taught')
                              : subject.defaultTeacher === 'class_teacher'
                                ? t('classes.assignments.default_homeroom', terms)
                                : t('classes.assignments.default_subject_teacher')}
                          </p>
                        </div>
                        <Select
                          label={t('classes.assignments.teacher_of', { subject: subject.name })}
                          srOnlyLabel
                          name={`assignments[${subject.code}]`}
                          defaultValue={subject.teacher?.value ?? ''}
                          disabled={readOnly}
                          options={teacherOptions(
                            t,
                            teachers,
                            subject.teacher,
                            t('classes.assignments.none')
                          )}
                          error={errors[`assignments.${subject.code}` as keyof typeof errors]}
                        />
                      </li>
                    ))}
                  </ul>
                  {!readOnly && (
                    <Button type="submit" disabled={processing}>
                      {processing ? t('common.status.saving') : t('classes.assignments.save')}
                    </Button>
                  )}
                </>
              )}
            </Form>
          )}
        </Section>
      </div>
    </>
  )
}
