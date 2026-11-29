import PricingComponent from '@/components/shadcn-studio/blocks/pricing-component-23/pricing-component-23'

const featureLabels = [
  'Courses',
  'Active users',
  'Cloud Storage',
  'Course customisation',
  'Course analytics',
  'Priority Support',
  'Custom Branding',
  'API & Integrations',
  'Security & Compliance'
]

const featureKeys = [
  'courses',
  'users',
  'storage',
  'customisation',
  'analytics',
  'support',
  'branding',
  'integrations',
  'security'
]

const plans = [
  {
    name: 'Personal',
    price: '$12',
    period: 'Per month',
    features: {
      courses: 'Sell up to 5 courses',
      users: '1 admin user',
      storage: '20 GB storage',
      customisation: true,
      analytics: false,
      support: 'Email support',
      branding: false,
      integrations: false,
      security: 'Standard security'
    }
  },
  {
    name: 'Team',
    price: '$99',
    period: 'Per month',
    isPopular: true,
    features: {
      courses: 'Sell up to 20 courses',
      users: 'Up to 10 team members',
      storage: '200 GB storage',
      customisation: true,
      analytics: true,
      support: 'Priority email support',
      branding: true,
      integrations: true,
      security: 'Advanced security'
    }
  },
  {
    name: 'Enterprise',
    price: '$299',
    period: 'Per month',
    features: {
      courses: 'Unlimited courses',
      users: 'Unlimited team members',
      storage: 'Unlimited storage',
      customisation: true,
      analytics: true,
      support: 'Dedicated account manager',
      branding: true,
      integrations: true,
      security: 'Security + SSO'
    }
  }
]

const PricingComponentPage = () => {
  return <PricingComponent plans={plans} featureKeys={featureKeys} featureLabels={featureLabels} />
}

export default PricingComponentPage
