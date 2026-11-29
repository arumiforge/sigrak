// Component Imports
import MultiStepForm, { type QuizData } from '@/components/shadcn-studio/blocks/multi-step-form-06/multi-step-form'

const quiz: QuizData = {
  title: 'L2 Multi-Step Workflow Orchestration',
  duration: '10 questions',
  questions: [
    {
      id: 'q1',
      question: 'Why do multi-step workflows generally outperform prompt on complex tasks?',
      options: [
        { id: 'a', text: 'They always use fewer total tokens' },
        {
          id: 'b',
          text: 'Each step has one focused job, which is easier to test, debug, and improve independently'
        },
        { id: 'c', text: 'They eliminate the need for any validation' },
        { id: 'd', text: 'They run without any risk of failure' }
      ],
      answer: 'b'
    },
    {
      id: 'q2',
      question: 'What is the purpose of a router step in a branching workflow?',
      options: [
        { id: 'a', text: 'To classify input and direct it to the appropriate specialized downstream chain' },
        { id: 'b', text: 'To randomly select which chain runs next' },
        { id: 'c', text: 'To merge every possible chain into a single prompt' },
        { id: 'd', text: 'To slow down the workflow intentionally for safety' }
      ],
      answer: 'a'
    },
    {
      id: 'q3',
      question: 'When should sub-tasks be executed in parallel rather than sequentially?',
      options: [
        { id: 'a', text: 'Only when the tasks depend heavily on each other' },
        { id: 'b', text: 'When the sub-tasks are independent and do not need each other’s output to run' },
        { id: 'c', text: 'Never — sequential execution is always safer' },
        { id: 'd', text: 'Only for tasks that involve no API calls' }
      ],
      answer: 'b'
    },
    {
      id: 'q4',
      question: 'What risk do agent loops introduce that fixed sequential chains do not?',
      options: [
        { id: 'a', text: 'They cannot call any external tools' },
        { id: 'b', text: 'Without clear stopping conditions, they can spiral into repetitive or runaway behavior' },
        { id: 'c', text: 'They are always slower than parallel execution' },
        { id: 'd', text: 'They cannot be logged or debugged at all' }
      ],
      answer: 'b'
    },
    {
      id: 'q5',
      question: 'Why is validating each step’s output important in a multi-step pipeline?',
      options: [
        { id: 'a', text: 'It has no real benefit but is good practice' },
        { id: 'b', text: 'It prevents an early error from silently corrupting every step downstream' },
        { id: 'c', text: 'It is only needed for the final output of the workflow' },
        { id: 'd', text: 'It removes the need for state management entirely' }
      ],
      answer: 'b'
    },
    {
      id: 'q6',
      question: 'What does the fan-out/fan-in pattern combine?',
      options: [
        { id: 'a', text: 'Two unrelated workflows running on different courses' },
        { id: 'b', text: 'Parallel execution of independent sub-tasks with a final step that merges their results' },
        { id: 'c', text: 'A single prompt repeated multiple times with no changes' },
        { id: 'd', text: 'Only sequential steps with no branching at all' }
      ],
      answer: 'b'
    },
    {
      id: 'q7',
      question: 'What is a common production bug related to partial failures in parallel branches?',
      options: [
        { id: 'a', text: 'Silently ignoring a failed branch’s absence during the aggregation step' },
        { id: 'b', text: 'Running too few parallel branches at once' },
        { id: 'c', text: 'Using sequential chains instead of parallel ones' },
        { id: 'd', text: 'Storing too much explicit state' }
      ],
      answer: 'a'
    },
    {
      id: 'q8',
      question: 'Why is an state object more reliable than stuffing full conversation history into context?',
      options: [
        { id: 'a', text: 'It is cheaper in tokens and makes the workflow easier to debug' },
        { id: 'b', text: 'It removes the need for any memory at all' },
        { id: 'c', text: 'It guarantees the workflow never fails' },
        { id: 'd', text: 'It automatically summarizes itself with no configuration' }
      ],
      answer: 'a'
    },
    {
      id: 'q9',
      question: 'What distinguishes short-term memory from long-term memory in a workflow?',
      options: [
        {
          id: 'a',
          text: 'Short-term memory is relevant only to the current run; long-term memory persists across runs or sessions'
        },
        { id: 'b', text: 'There is no meaningful difference between them' },
        { id: 'c', text: 'Long-term memory should always store every detail from every run' },
        { id: 'd', text: 'Short-term memory is only used for API keys' }
      ],
      answer: 'a'
    },
    {
      id: 'q10',
      question: 'Why does a workflow step need to be idempotent?',
      options: [
        { id: 'a', text: 'So it can be retried after failure without duplicating side effects' },
        { id: 'b', text: 'So it always produces a different result each time it runs' },
        { id: 'c', text: 'So it never needs to be logged' },
        { id: 'd', text: 'So it can skip validation entirely' }
      ],
      answer: 'a'
    }
  ]
}

const MultiStepFormPage = () => {
  return (
    <div className='py-8 sm:py-16 lg:py-24'>
      <div className='mx-auto max-w-7xl px-4 sm:px-6 lg:px-8'>
        <MultiStepForm data={quiz} />
      </div>
    </div>
  )
}

export default MultiStepFormPage
