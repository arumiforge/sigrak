import TestimonialsComponent from '@/components/shadcn-studio/blocks/testimonials-component-02/testimonials-component-02'
import type { TestimonialItem } from '@/components/shadcn-studio/blocks/testimonials-component-02/testimonials-component-02'

const testimonials: TestimonialItem[] = [
  {
    name: 'Eleanor Pena',
    handle: '@BerryB777',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-2.png?width=48&height=48&format=auto',
    rating: 5,
    title: 'Seamless Integration',
    content:
      'ShadCN/studio has made my development process so much easier! The components are intuitive and blend perfectly with Tailwind CSS.',
    platformName: 'G2',
    platformImage: 'https://cdn.shadcnstudio.com/ss-assets/brand-logo/g2-logo.png?width=22&height=22&format=auto'
  },
  {
    name: 'Theresa Webb',
    handle: '@inverse_hq',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-3.png?width=48&height=48&format=auto',
    rating: 4.5,
    title: 'Game Changer for Developers',
    content:
      'ShadCN/studio has made my development process so much easier! The components are intuitive and blend perfectly with Tailwind CSS.',
    platformName: 'Twitter',
    platformImage: 'https://cdn.shadcnstudio.com/ss-assets/brand-logo/twitter-icon.png?width=22&height=22&format=auto'
  },
  {
    name: 'Esther Howard',
    handle: '@oxtuggs',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-1.png?width=48&height=48&format=auto',
    rating: 4.5,
    title: 'Highly Recommended',
    content:
      "The attention to detail in ShadCN/studio's components is impressive. It saves me so much time and effort in my projects!",
    platformName: 'Trustpilot',
    platformImage:
      'https://cdn.shadcnstudio.com/ss-assets/brand-logo/trustpilot-icon.png?width=22&height=22&format=auto'
  },
  {
    name: 'Floyd Miles',
    handle: '@Athar',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-3.png?width=48&height=48&format=auto',
    rating: 4.5,
    title: 'Incredible Support',
    content:
      'The support team behind ShadCN/studio is fantastic! They helped me with integration issues quickly and efficiently, ensuring a smooth development process.',
    platformName: 'Twitter',
    platformImage: 'https://cdn.shadcnstudio.com/ss-assets/brand-logo/twitter-icon.png?width=22&height=22&format=auto'
  },
  {
    name: 'Brad Hanna',
    handle: '@Marko',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-2.png?width=48&height=48&format=auto',
    rating: 4.5,
    title: 'Perfect for Rapid Development',
    content:
      'shadcn/studio has significantly sped up my development process. The pre-built components are perfect for rapid prototyping!',
    platformName: 'Twitter',
    platformImage: 'https://cdn.shadcnstudio.com/ss-assets/brand-logo/twitter-icon.png?width=22&height=22&format=auto'
  },
  {
    name: 'Cody Fisher',
    handle: '@BerryB777',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-2.png?width=48&height=48&format=auto',
    rating: 5,
    title: 'Effortless Design',
    content:
      'ShadCN/studio has truly elevated my projects! The components are not only easy to use but also enhance the overall user experience. Highly recommend for any Tailwind CSS developer!',
    platformName: 'G2',
    platformImage: 'https://cdn.shadcnstudio.com/ss-assets/brand-logo/g2-logo.png?width=22&height=22&format=auto'
  },
  {
    name: 'Esther Howard',
    handle: '@oxtuggs',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-2.png?width=48&height=48&format=auto',
    rating: 4.5,
    title: 'Fantastic Component Library',
    content:
      'ShadCN/studio is a fantastic tool for any developer using Tailwind CSS. The components are not only beautiful but also functional!',
    platformName: 'Trustpilot',
    platformImage:
      'https://cdn.shadcnstudio.com/ss-assets/brand-logo/trustpilot-icon.png?width=22&height=22&format=auto'
  },
  {
    name: 'Dianne Russell',
    handle: '@mukherjee',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-4.png?width=48&height=48&format=auto',
    rating: 5,
    title: 'Exceptional User Experience',
    content:
      'shadcn/studio has truly elevated my projects! The components are not only easy to use but also enhance the overall user experience.',
    platformName: 'Trustpilot',
    platformImage:
      'https://cdn.shadcnstudio.com/ss-assets/brand-logo/trustpilot-icon.png?width=22&height=22&format=auto'
  },
  {
    name: 'Kathryn Murphy',
    handle: '@stap',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-1.png?width=48&height=48&format=auto',
    rating: 4.5,
    title: 'A Must-Have for Tailwind Users',
    content:
      'ShadCN/studio is a must-have for anyone working with Tailwind CSS. The library is well-organized, incredibly user-friendly, and offers outstanding flexibility for customization!',
    platformName: 'Twitter',
    platformImage: 'https://cdn.shadcnstudio.com/ss-assets/brand-logo/twitter-icon.png?width=22&height=22&format=auto'
  }
]

const TestimonialsComponentPage = () => {
  return <TestimonialsComponent testimonials={testimonials} />
}

export default TestimonialsComponentPage
