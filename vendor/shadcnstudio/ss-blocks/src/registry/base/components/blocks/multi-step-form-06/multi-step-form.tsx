'use client'

// React Imports
import { useState } from 'react'

// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'

import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { Progress } from '@/components/ui/progress'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'

import CompleteStep from '@/components/shadcn-studio/blocks/multi-step-form-06/complete-step'

// Util Imports
import { cn } from '@/lib/utils'

export type QuizOption = {
  id: string
  text: string
}

export type QuizQuestion = {
  id: string
  question: string
  options: QuizOption[]
  answer: string
}

export type QuizData = {
  title: string
  duration: string
  questions: QuizQuestion[]
}

const MultiStepForm = ({ data }: { data: QuizData }) => {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [savedAnswers, setSavedAnswers] = useState<Record<string, string>>({})
  const [selectedOption, setSelectedOption] = useState('')
  const [isCompleted, setIsCompleted] = useState(false)

  const { questions } = data
  const totalQuestions = questions.length
  const currentQuestion = questions[currentIndex]
  const isLastQuestion = currentIndex === totalQuestions - 1

  const goToQuestion = (index: number) => {
    setCurrentIndex(index)
    setSelectedOption(savedAnswers[questions[index].id] ?? '')
  }

  const saveCurrentAnswer = () => {
    if (selectedOption) {
      setSavedAnswers(previousAnswers => ({ ...previousAnswers, [currentQuestion.id]: selectedOption }))
    }
  }

  const handleSaveAndNext = () => {
    saveCurrentAnswer()
    goToQuestion(currentIndex + 1)
  }

  const handleSubmit = () => {
    saveCurrentAnswer()
    setIsCompleted(true)
  }

  const handlePrevious = () => {
    saveCurrentAnswer()

    if (currentIndex > 0) {
      goToQuestion(currentIndex - 1)
    }
  }

  const handleReset = () => {
    setCurrentIndex(0)
    setSavedAnswers({})
    setSelectedOption('')
    setIsCompleted(false)
  }

  if (isCompleted) {
    const correctCount = questions.filter(question => savedAnswers[question.id] === question.answer).length

    return <CompleteStep title={data.title} correct={correctCount} total={totalQuestions} onReset={handleReset} />
  }

  return (
    <div className='grid grid-cols-1 items-stretch gap-8 lg:grid-cols-[minmax(0,1fr)_380px]'>
      <section className='order-2 flex flex-col lg:order-1 lg:min-h-145'>
        <div>
          <div className='flex flex-col gap-2'>
            <p className='text-3xl font-semibold'>Q.{String(currentIndex + 1).padStart(2, '0')}</p>
            <h1 className='min-h-16 max-w-3xl text-2xl leading-8 font-medium'>{currentQuestion.question}</h1>
          </div>

          <RadioGroup
            value={selectedOption}
            onValueChange={setSelectedOption}
            className='mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2'
          >
            {currentQuestion.options.map(option => {
              const isSelected = selectedOption === option.id

              return (
                <Label
                  key={option.id}
                  className={cn(
                    'text-muted-foreground hover:border-primary flex cursor-pointer items-start gap-3 rounded-lg border p-3 text-sm leading-5 font-normal transition-colors',
                    isSelected && 'border-primary'
                  )}
                >
                  <RadioGroupItem value={option.id} className='mt-0.5 size-4 shrink-0' />
                  <span>{option.text}</span>
                </Label>
              )
            })}
          </RadioGroup>
        </div>

        <div className='grid grid-cols-2 items-end gap-4 pt-12 sm:grid-cols-[auto_1fr_auto] lg:mt-auto'>
          <Button variant='secondary' onClick={handlePrevious} disabled={currentIndex === 0} className='gap-1.5 px-4'>
            <IconPlaceholder
              lucide='ChevronLeftIcon'
              tabler='IconChevronLeft'
              hugeicons='ArrowLeft01Icon'
              phosphor='CaretLeftIcon'
              remixicon='RiArrowLeftSLine'
              className='size-4'
            />
            Previous
          </Button>

          <div className='order-first col-span-2 mx-auto flex w-full max-w-56 flex-col items-center gap-2 sm:order-0 sm:col-span-1'>
            <span className='text-base'>
              {String(currentIndex + 1).padStart(2, '0')}/{totalQuestions}
            </span>
            <Progress
              value={((currentIndex + 1) / totalQuestions) * 100}
              className='w-full **:data-[slot=progress-track]:h-1.5'
            />
          </div>

          <Button
            variant='secondary'
            onClick={isLastQuestion ? handleSubmit : handleSaveAndNext}
            disabled={!selectedOption}
            className='gap-1.5 justify-self-end px-4'
          >
            {isLastQuestion ? 'Submit' : 'Save & next'}
            <IconPlaceholder
              lucide='ChevronRightIcon'
              tabler='IconChevronRight'
              hugeicons='ArrowRight01Icon'
              phosphor='CaretRightIcon'
              remixicon='RiArrowRightSLine'
              className='size-4'
            />
          </Button>
        </div>
      </section>

      <Card className='order-1 lg:order-2'>
        <CardHeader>
          <CardTitle className='text-lg font-medium'>Questions</CardTitle>
        </CardHeader>

        <CardContent>
          <ol className='flex flex-col gap-1'>
            {questions.map((question, index) => {
              const savedAnswer = savedAnswers[question.id]
              const isCorrect = savedAnswer ? savedAnswer === question.answer : null
              const isCurrent = index === currentIndex

              return (
                <li key={question.id}>
                  <button
                    type='button'
                    onClick={() => goToQuestion(index)}
                    className={cn(
                      'hover:bg-muted flex w-full cursor-pointer items-start gap-2 rounded-md px-1.5 py-2 text-left text-sm leading-5 transition-colors',
                      isCurrent || savedAnswer ? 'text-foreground' : 'text-muted-foreground'
                    )}
                  >
                    <span className='shrink-0'>{index + 1}.</span>
                    <span className='min-w-0 flex-1'>{question.question}</span>
                    {isCorrect === true && (
                      <div className='mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-green-600 dark:bg-green-400'>
                        <IconPlaceholder
                          lucide='CheckIcon'
                          tabler='IconCheck'
                          hugeicons='CheckmarkCircle02Icon'
                          phosphor='CheckIcon'
                          remixicon='RiCheckLine'
                          className='size-4 text-white'
                        />
                      </div>
                    )}

                    {isCorrect === false && (
                      <div className='bg-destructive mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full'>
                        <IconPlaceholder
                          lucide='XIcon'
                          tabler='IconX'
                          hugeicons='Cancel01Icon'
                          phosphor='XIcon'
                          remixicon='RiCloseLine'
                          className='size-4 text-white'
                        />
                      </div>
                    )}
                  </button>
                </li>
              )
            })}
          </ol>
        </CardContent>
      </Card>
    </div>
  )
}

export default MultiStepForm
