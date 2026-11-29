import TestimonialsComponent from '@/components/shadcn-studio/blocks/testimonials-component-09/testimonials-component-09'
import type { TestimonialItem } from '@/components/shadcn-studio/blocks/testimonials-component-09/testimonials-component-09'

const testimonials: TestimonialItem[] = [
  {
    name: 'Carter Ekstrom Bothman',
    role: 'CEO & Co Founder',
    company: 'Outlook',
    videoUrl: 'https://www.youtube.com/embed/1fzAXRBfwgY',
    title: 'Carter Ekstrom Bothman testimonial'
  },
  {
    name: 'Hanna Curtis',
    role: 'CEO & Co Founder',
    company: 'Zeplin',
    videoUrl: 'https://www.youtube.com/embed/uMIU8BiI_Ls',
    title: 'Hanna Curtis testimonial'
  },
  {
    name: 'Zaire Bergson',
    role: 'CEO & Co Founder',
    company: 'Dribbble',
    videoUrl: 'https://www.youtube.com/embed/_CozYb52FM0',
    title: 'Zaire Bergson testimonial'
  }
]

const TestimonialsComponentPage = () => {
  return <TestimonialsComponent testimonials={testimonials} />
}

export default TestimonialsComponentPage
