import TestimonialsComponent, {
  type StoryCardData
} from '@/components/shadcn-studio/blocks/testimonials-component-27/testimonials-component-27'

const testimonials: StoryCardData[] = [
  {
    type: 'image',
    image:
      'https://cdn.shadcnstudio.com/ss-assets/landing-page/templates-page/skillsphere/images/testimonial-section/testimonial-1.png',
    name: 'Ava Martinez',
    role: 'Digital Marketing Student'
  },
  {
    type: 'testimonial',
    quote:
      'What I liked most was the practical approach. It wasn’t just theory — every lesson showed how things work in real scenarios. This hands-on experience made the learning process much more engaging.',
    name: 'Jessica Bennett',
    role: 'MBA – Marketing',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-48.png'
  },
  {
    type: 'image',
    image:
      'https://cdn.shadcnstudio.com/ss-assets/landing-page/templates-page/skillsphere/images/testimonial-section/testimonial-2.png',
    name: 'Liam Johnson',
    role: 'Software Development Student'
  },
  {
    type: 'testimonial',
    quote:
      'I enrolled to improve my fundamentals, but the structured lessons and real examples helped me understand concepts much faster than I expected. This approach made learning both engaging and effective.',
    name: 'Michael Harris',
    role: 'Frontend Development Student',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-34.png'
  },
  {
    type: 'image',
    image:
      'https://cdn.shadcnstudio.com/ss-assets/landing-page/templates-page/skillsphere/images/testimonial-section/testimonial-4.png',
    name: 'Ethan Walker',
    role: 'Software Development Student'
  },
  {
    type: 'testimonial',
    quote:
      'The instructors break down difficult concepts in a very approachable way. It really helped strengthen my basics. I feel more confident in my skills now. I highly recommend this platform to anyone looking to enhance their knowledge.',
    name: 'Olivia Thompson',
    role: 'M.Sc. IT Student',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-55.png'
  },
  {
    type: 'image',
    image:
      'https://cdn.shadcnstudio.com/ss-assets/landing-page/templates-page/skillsphere/images/testimonial-section/testimonial-3.png',
    name: 'Sophia Reynolds',
    role: 'Business Analytics Student'
  },
  {
    type: 'testimonial',
    quote:
      'What stood out for me was the real-world examples. It helped me understand how skills apply beyond the classroom. This practical approach made the learning experience much more valuable and relevant to my career goals.',
    name: 'Sarah Williams',
    role: 'Frontend Development Student',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-58.png'
  }
]

const TestimonialsComponentPage = () => {
  return <TestimonialsComponent testimonials={testimonials} />
}

export default TestimonialsComponentPage
