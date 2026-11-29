import Process from '@/components/shadcn-studio/blocks/timeline-component-04/timeline-component-04'

// Timeline data for the component
const timelineData = [
  {
    title: 'UI/UX Intern',
    date: 'June 2022',
    employmentType: 'Full-time',
    period: '2022 - 2023',
    skills: ['Figma', 'Design systems', 'Canvas', 'Adobe XD', 'Sketch'],
    responsibilities: [
      'Contributed to designing intuitive and visually engaging interfaces by creating wireframes, prototypes, and high-fidelity mockups.',
      'Assisted in developing and maintaining a scalable design system that improved team workflow and visual consistency across projects.',
      'Collaborated with product managers and developers to refine user flows, ensuring clarity and ease of use for end-users.'
    ]
  },
  {
    title: 'Jr. UI/UX Designer',
    date: 'June 2023',
    employmentType: 'Full-time',
    period: '2023 - 2024',
    skills: ['Figma', 'Prototyping', 'User Research', 'Wireframing', 'Adobe Creative Suite'],
    responsibilities: [
      'Supported designing intuitive and visually engaging interfaces by creating wireframes, design, prototypes, and high-fidelity mockups .',
      'Assisted in developing and maintaining a scalable design system that supported team workflow and visual consistency across projects.',
      'Worked with product managers and developers to improve user flows, ensuring clarity and ease of use for end-users.'
    ]
  },
  {
    title: 'UI/UX Designer',
    date: 'June 2024',
    employmentType: 'Full-time',
    period: '2024 - 2025',
    skills: ['Advanced Figma', 'Design Thinking', 'Accessibility', 'Usability Testing', 'Interaction Design'],
    responsibilities: [
      'Designed intuitive and visually compelling interfaces by producing wireframes, interactive prototypes',
      'Developed and maintained a scalable design system that enhanced team efficiency and ensured visual consistency across digital products.',
      'Collaborated closely with product managers and developers to refine complex user flows, ensuring clarity and effortless usability for end-users.'
    ]
  },
  {
    title: 'Sr. UI/UX Designer',
    date: 'June 2025',
    employmentType: 'Full-time',
    period: '2025 - Present',
    skills: [
      'Design Leadership',
      'Strategic Thinking',
      'Cross-functional Collaboration',
      'Design Systems',
      'Mentorship'
    ],
    responsibilities: [
      'Led and creating designing intuitive and visually engaging interfaces by creating wireframes, prototypes, and high-fidelity mockups.',
      'Led development and maintenance of a scalable design system that improved team workflow and visual consistency across projects.',
      'Partnered with product managers and developers to optimize user flows, ensuring clarity and ease of use for end-users.'
    ]
  }
]

const ProcessPage = () => {
  return <Process data={timelineData} />
}

export default ProcessPage
