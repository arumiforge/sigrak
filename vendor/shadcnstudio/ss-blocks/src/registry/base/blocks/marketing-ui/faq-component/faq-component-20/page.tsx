import FAQ from '@/components/shadcn-studio/blocks/faq-component-20/faq-component-20'

const faqItems = [
  {
    question: 'Do I need to book an appointment before visiting?',
    answer:
      'Yes, we recommend booking an appointment in advance so our team can prepare for your consultation and reduce waiting time.'
  },
  {
    question: 'How long does a skin consultation take?',
    answer: 'Most consultations take around 20 to 30 minutes, depending on your skin concern and treatment discussion.'
  },
  {
    question: 'Can I choose a treatment while booking?',
    answer:
      'Yes, you can select your preferred treatment while booking. Our specialist will still review your skin and suggest the best option during consultation.'
  },
  {
    question: 'Is my personal information kept private?',
    answer:
      'Yes, your information is kept private and only used to contact you about your appointment or treatment request.'
  },
  {
    question: 'How can I contact the clinic for more details?',
    answer:
      'You can call, email, or send us a message through the contact form, and our care team will guide you with the next step.'
  }
]

const FAQPage = () => {
  return <FAQ faqItems={faqItems} />
}

export default FAQPage
