import FAQ from '@/components/shadcn-studio/blocks/faq-component-23/faq-component-23'

const faqCategories = [
  {
    title: 'Courses & Enrolment',
    faqs: [
      {
        question: 'Do I need to pay for each course separately?',
        answer:
          'Some courses are free, while others require individual purchase. Paid courses provide full access to learn all lessons and materials once enrolled.'
      },
      {
        question: 'Can I access courses anytime after enrolling?',
        answer:
          'Yes, you need to purchase a separate license for each website where you plan to use our components. This ensures licensing compliance and helps us maintain our products.'
      },
      {
        question: 'Are the courses suitable for beginners?',
        answer:
          'A regular license grants you permission to use our components in a single end product (website or application) that users can access for free. This includes personal websites, business websites, and free web applications.'
      },
      {
        question: 'Can I enroll in multiple courses at once?',
        answer:
          'An extended license provides additional rights beyond the regular license. It allows you to use our components in products that require users to pay before accessing them (SaaS, premium websites, etc.).'
      },
      {
        question: 'What happens if I don’t complete a course?',
        answer:
          'Yes, upon successful completion of a course, you will receive a certificate of completion and This certificate can be shared on your professional profiles.'
      }
    ]
  },
  {
    title: 'Account & Access',
    faqs: [
      {
        question: 'How do I reset my password?',
        answer:
          'You can reset your password by selecting the “Forgot Password” option on the login page and following the instructions sent to your registered email address.'
      },
      {
        question: 'Can I change my email address?',
        answer:
          'Yes, you can update your email address from your account settings and You may need to verify your new email address before the change takes effect.'
      },
      {
        question: 'Why can’t I access my purchased course?',
        answer:
          'Make sure you are signed in with the account used to purchase the course. If you still cannot access it, please check your purchase status or contact our support team for assistance.'
      },
      {
        question: 'Can I access courses on mobile devices?',
        answer:
          'Yes, the platform is accessible on different device types, including desktop, tablet, and mobile devices. You can easily switch between devices to access your content.'
      },
      {
        question: 'Can I access my account on multiple devices?',
        answer:
          'Yes, you can access your account on multiple devices. Your courses and account information will remain synchronized across your multiple devices.'
      }
    ]
  },
  {
    title: 'Payments & Certificates',
    faqs: [
      {
        question: 'What payment methods are accepted?',
        answer: 'We accept major credit/debit cards and other supported payment options shown at checkout.'
      },
      {
        question: 'Will I receive a certificate after completing a course?',
        answer: 'Yes, you will receive a certificate of completion after successfully completing the course.'
      },
      {
        question: 'How do I download my certificate?',
        answer:
          'Once you complete the course, you can download your certificate from your account or course completion page.'
      },
      {
        question: 'Can I get a refund?',
        answer:
          'Refund eligibility depends on the course and purchase terms. Please contact our support team with your purchase details for assistance.'
      },
      {
        question: 'How can I have my certificate?',
        answer:
          'After completing the course, your certificate will be available in your account. You can view and download it from the certificate section.'
      }
    ]
  },
  {
    title: 'Technical & Support',
    faqs: [
      {
        question: 'Can I ask instructors questions directly?',
        answer:
          'Yes, you can ask instructors questions through the available course discussion or support channels, depending on the course.'
      },
      {
        question: 'How long does it take to receive a response from support?',
        answer:
          'Our support team typically responds within one business day. Response times may vary depending on the complexity of your request.'
      },
      {
        question: 'How can I report a technical problem?',
        answer:
          'You can report a technical problem by contacting our support team and providing details about the issue.'
      },
      {
        question: 'Can I contact the instructor directly?',
        answer:
          'Instructor contact options depend on course. If direct communication is available, you can use the contact or discussion options provided course.'
      },
      {
        question: 'What should I do if a video is not loading?',
        answer:
          'Try refreshing the page, clearing your browser cache, or switching browsers. If the issue continues, contact support.'
      }
    ]
  }
]

const FAQPage = () => {
  return <FAQ faqCategories={faqCategories} />
}

export default FAQPage
