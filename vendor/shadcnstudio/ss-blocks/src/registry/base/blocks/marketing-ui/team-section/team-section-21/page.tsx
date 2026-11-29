import Team from '@/components/shadcn-studio/blocks/team-section-21/team-section-21'

const teamMembers = [
  {
    img: 'https://cdn.shadcnstudio.com/ss-assets/landing-page/templates-page/pureskin/pure-skin-images/our-team-images/our-team-1.png',
    name: 'Dr. Olivia Morgan',
    role: 'Clinical Dermatologist',
    description:
      'Specializes in glow therapy, anti-aging care, and aesthetic treatments for natural, confident results.'
  },
  {
    img: 'https://cdn.shadcnstudio.com/ss-assets/landing-page/templates-page/pureskin/pure-skin-images/our-team-images/our-team-2.png',
    name: 'Dr. Kevin Mitchell',
    role: 'Clinical Dermatologist',
    description: 'Expert in skin analysis, acne care, and long-term treatment planning for healthier, clearer skin.'
  },
  {
    img: 'https://cdn.shadcnstudio.com/ss-assets/landing-page/templates-page/pureskin/pure-skin-images/our-team-images/our-team-3.png',
    name: 'Maya Bennett',
    role: 'Skin Care Therapist',
    description:
      'Supports patients with facial treatments, hydration care, skincare guidance, and gentle aftercare support.'
  },
  {
    img: 'https://cdn.shadcnstudio.com/ss-assets/landing-page/templates-page/pureskin/pure-skin-images/our-team-images/our-team-4.png',
    name: 'Sophia Lane',
    role: 'Patient Care Coordinator',
    description: 'Guides patients through appointments, preparation, follow-up support, and a smooth clinic experience.'
  },
  {
    img: 'https://cdn.shadcnstudio.com/ss-assets/landing-page/templates-page/pureskin/pure-skin-images/our-team-images/our-team-5.png',
    name: 'Emma Carter',
    role: 'Clinic Experience Manager',
    description:
      'Ensures every clinic visit feels organized, welcoming, comfortable, and stress-free from start to finish.'
  }
]

const TeamPage = () => {
  return <Team teamMembers={teamMembers} />
}

export default TeamPage
