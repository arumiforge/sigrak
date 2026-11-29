import CompareUILib from '@/components/shadcn-studio/blocks/compare-06/compare-06'

const comparisonData = {
  products: [
    {
      brand: 'NOISE',
      name: 'Boult Drift+ Smart Watch 1.85"HD Display, Advanced Bluetooth Calling',
      image: 'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/compare/image-09.png',
      price: 50,
      originalPrice: 200,
      discount: '(25% OFF)',
      availability: 'In stock' as const
    },
    {
      brand: 'NOISE',
      name: 'Noise Pulse 2 Max 1.85" Display, Bluetooth Calling, 10 Days Battery',
      image: 'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/compare/image-08.png',
      price: 70,
      originalPrice: 350,
      discount: '(20% OFF)',
      availability: 'Limited stock' as const
    },
    {
      brand: 'APPLE',
      name: 'Fire-Boltt Brilla Smart Watch with 1.3" HD Display, Heart Rate Monitor',
      image: 'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/compare/image-07.png',
      price: 90,
      originalPrice: 60,
      discount: '(10% OFF)',
      availability: 'In stock' as const
    }
  ],
  features: [
    {
      name: 'Resolution',
      values: ['$199', '$249', '$179']
    },
    {
      name: 'Screen Size',
      values: ['1.4"', '1.6"', '1.3"']
    },
    {
      name: 'Resolution',
      values: ['400 × 400 px', '454 × 454 px', '360 × 360 px']
    },
    {
      name: 'Battery Life',
      values: ['Up to 7 days', 'Up to 10 days', 'Up to 5 days']
    },
    {
      name: 'Water Resistance',
      values: ['5 ATM', 'IP68', '3 ATM']
    },
    {
      name: 'Heart Rate Monitor',
      values: [true, true, true]
    },
    {
      name: 'NFC Payments',
      values: [false, true, false]
    },
    {
      name: 'Weight',
      values: ['48 g', '52 g', '42 g']
    },
    {
      name: 'Colours Available',
      values: ['Black', 'Silver Black, Brown, Blue', 'Black, grey']
    },
    {
      name: 'Warranty',
      values: ['1 year', '6 months', '1 year']
    }
  ]
}

const CompareUILibPage = () => {
  return <CompareUILib data={comparisonData} />
}

export default CompareUILibPage
