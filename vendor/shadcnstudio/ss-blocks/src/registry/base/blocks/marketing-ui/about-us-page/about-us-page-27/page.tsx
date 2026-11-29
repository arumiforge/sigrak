import AboutUs from '@/components/shadcn-studio/blocks/about-us-page-27/about-us-page-27'

const consultationSteps = [
  {
    id: 1,
    title: 'Submit Your Request',
    description: 'Share your skin concern, preferred date, and treatment interest through the booking form.'
  },
  {
    id: 2,
    title: 'Care Team Review',
    description: 'Our team reviews your details and understands what kind of support you need.'
  },
  {
    id: 3,
    title: 'Appointment Book',
    description: 'We confirm your preferred slot and share the next steps so you feel prepared.'
  },
  {
    id: 4,
    title: 'Visit PureSkin',
    description: 'Meet our skin specialist, discuss your concern, and receive care plan with us.'
  }
]

const AboutUsPage = () => {
  return <AboutUs consultationSteps={consultationSteps} />
}

export default AboutUsPage
