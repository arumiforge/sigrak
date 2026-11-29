import TestimonialsComponent from '@/components/shadcn-studio/blocks/testimonials-component-25/testimonials-component-25'

const testimonials = [
  {
    id: 1,
    image:
      'https://cdn.shadcnstudio.com/ss-assets/landing-page/templates-page/pureskin/pure-skin-images/testimonials-images/testimonials-1.png',
    description:
      'I was dealing with frequent breakouts and felt confused about what my skin actually needed. PureSkin explained everything clearly and created a treatment plan that felt simple, safe, and personal.',
    doctor: 'Emma Collins',
    specialist: 'Acne Treatment'
  },
  {
    id: 2,
    image:
      'https://cdn.shadcnstudio.com/ss-assets/landing-page/templates-page/pureskin/pure-skin-images/testimonials-images/testimonials-2.png',
    description:
      'My dark spots and uneven tone were bothering me for a long time. The consultation helped me understand the cause, and the treatment plan gave me more confidence in my skin.',
    doctor: 'Sophia Bennett',
    specialist: 'Pigmentation Care'
  },
  {
    id: 3,
    image:
      'https://cdn.shadcnstudio.com/ss-assets/landing-page/templates-page/pureskin/pure-skin-images/testimonials-images/testimonials-3.png',
    description:
      'I visited PureSkin because my skin looked dull and tired. The glow treatment was calming, and my skin felt fresher, smoother, and more radiant afterward.',
    doctor: 'Olivia Carter',
    specialist: 'Skin Glow Therapy'
  },
  {
    id: 4,
    image:
      'https://cdn.shadcnstudio.com/ss-assets/landing-page/templates-page/pureskin/pure-skin-images/testimonials-images/testimonials-4.png',
    description:
      'The clinic felt clean, modern, and relaxing. My hydration facial was gentle, and the team also shared helpful skincare tips I could follow at home.',
    doctor: 'Grace Morgan',
    specialist: 'Hydration Facial'
  }
]

const TestimonialsComponentPage = () => {
  return (
    <div className='py-8 sm:py-16 lg:py-24'>
      <div className='mx-auto min-h-screen max-w-7xl px-4 sm:px-6 lg:px-8'>
        <TestimonialsComponent testimonials={testimonials} />
      </div>
    </div>
  )
}

export default TestimonialsComponentPage
