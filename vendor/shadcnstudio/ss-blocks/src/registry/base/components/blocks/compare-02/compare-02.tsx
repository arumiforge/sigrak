'use client'

import { useState } from 'react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'

import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { MotionPreset } from '@/components/ui/motion-preset'

type CardData = {
  image: string
  benefits: string[]
  annualFee: string
  rewardTitle: string
  rewardDescription: string
  cardType: 'debit' | 'credit'
  rewardsType: 'cashback' | 'points' | 'miles'
  issuingBank: 'chase' | 'amex' | 'other'
}

type CompareCardsData = {
  cards: CardData[]
}

const cardFilterItems = [
  { label: 'All Cards', value: 'all' },
  { label: 'Debit', value: 'debit' },
  { label: 'Credit', value: 'credit' }
]

const feeFilterItems = [
  { label: 'All Fees', value: 'all' },
  { label: 'Free', value: 'free' },
  { label: 'Under $100', value: 'under-100' },
  { label: 'Over $100', value: 'over-100' }
]

const rewardsFilterItems = [
  { label: 'All Rewards', value: 'all' },
  { label: 'Cashback', value: 'cashback' },
  { label: 'Points', value: 'points' },
  { label: 'Miles', value: 'miles' }
]

const bankFilterItems = [
  { label: 'All Banks', value: 'all' },
  { label: 'Chase', value: 'chase' },
  { label: 'Amex', value: 'amex' }
]

const CompareUILib = ({ data }: { data: CompareCardsData }) => {
  const [cardFilter, setCardFilter] = useState('all')
  const [feeFilter, setFeeFilter] = useState('all')
  const [rewardsFilter, setRewardsFilter] = useState('all')
  const [bankFilter, setBankFilter] = useState('all')
  const [filteredCards, setFilteredCards] = useState(data.cards)

  const handleSearch = () => {
    const result = data.cards.filter(card => {
      if (cardFilter !== 'all' && card.cardType !== cardFilter) return false

      if (feeFilter !== 'all') {
        const fee = parseInt(card.annualFee.replace(/[^0-9]/g, '')) || 0

        if (feeFilter === 'free' && fee !== 0) return false
        if (feeFilter === 'under-100' && fee >= 100) return false
        if (feeFilter === 'over-100' && fee <= 100) return false
      }

      if (rewardsFilter !== 'all' && card.rewardsType !== rewardsFilter) return false
      if (bankFilter !== 'all' && card.issuingBank !== bankFilter) return false

      return true
    })

    setFilteredCards(result)
  }

  return (
    <div className='bg-background px-4 py-8 sm:px-6 sm:py-16 lg:px-8 lg:py-24'>
      <div className='bg-background mx-auto max-w-7xl space-y-8 rounded-3xl md:space-y-16 lg:space-y-24'>
        {/* Header */}
        <div className='flex flex-col items-center gap-4'>
          <h2 className='flex gap-1.5 text-center text-xl font-semibold max-sm:flex-col sm:text-2xl md:text-3xl lg:text-4xl'>
            Compare Top Cards and Make a
            <span className='decoration-primary relative text-nowrap'>
              Smarter Choice
              <svg
                viewBox='0 0 402 15'
                fill='none'
                xmlns='http://www.w3.org/2000/svg'
                className='absolute -bottom-4 left-0 h-5 w-full max-md:hidden'
                preserveAspectRatio='xMinYMin meet'
                shapeRendering='geometricPrecision'
              >
                <MotionPreset
                  component='path'
                  delay={0.9}
                  transition={{ duration: 0.7 }}
                  motionProps={{
                    d: 'M2.11657 12.6443C77.7735 6.50977 148.406 3.60813 224.607 2.20872C280.919 1.17455 340.804 6.03954 396.499 8.54297M396.499 8.54297C407.66 8.73244 384.031 7.50791 396.499 8.54297Z',
                    stroke: 'currentColor',
                    strokeWidth: '3.5',
                    strokeLinecap: 'round',
                    vectorEffect: 'non-scaling-stroke',
                    variants: {
                      hidden: { pathLength: 0, opacity: 0 },
                      visible: {
                        pathLength: 1,
                        opacity: 1
                      }
                    }
                  }}
                />
              </svg>
            </span>
          </h2>
          <p className='text-muted-foreground mx-auto max-w-4xl text-center md:text-xl'>
            Explore and compare the top debit and credit cards based on fees, rewards, benefits, and features. Find the
            perfect card that fits your spending habits and financial goals.
          </p>
        </div>

        {/* Filters */}
        <div className='mb-12 flex flex-wrap items-center justify-center gap-4 max-sm:items-start'>
          <div className='flex items-center justify-center max-md:flex-wrap max-sm:gap-2 sm:max-md:gap-4'>
            <div className='relative'>
              <Select items={cardFilterItems} value={cardFilter} onValueChange={v => v && setCardFilter(v)}>
                <SelectTrigger
                  id='select-icon'
                  className='text-accent-foreground input-lg w-35 pr-4 pl-10 sm:w-45 md:rounded-r-none md:border-r-0 lg:w-[212.5px]'
                >
                  <div className='text-foreground pointer-events-none absolute inset-y-0 left-0 flex items-center justify-center pl-2.5 group-has-[select[disabled]]:opacity-50'>
                    <IconPlaceholder
                      lucide='CreditCardIcon'
                      tabler='IconCreditCard'
                      hugeicons='CreditCardIcon'
                      phosphor='CreditCardIcon'
                      remixicon='RiBankCardLine'
                      className='size-4.5'
                      aria-hidden='true'
                    />
                  </div>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    {cardFilterItems.map(item => (
                      <SelectItem key={item.value} value={item.value}>
                        {item.label}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </div>
            <div className='relative'>
              <Select items={feeFilterItems} value={feeFilter} onValueChange={v => v && setFeeFilter(v)}>
                <SelectTrigger
                  id='select-fee'
                  className='text-accent-foreground input-lg w-35 pr-4 pl-10 sm:w-45 md:rounded-none md:border-r-0 lg:w-[212.5px]'
                >
                  <div className='text-foreground pointer-events-none absolute inset-y-0 left-0 flex items-center justify-center pl-2.5 group-has-[select[disabled]]:opacity-50'>
                    <IconPlaceholder
                      lucide='DollarSignIcon'
                      tabler='IconCurrencyDollar'
                      hugeicons='Dollar02Icon'
                      phosphor='CurrencyDollarIcon'
                      remixicon='RiMoneyDollarCircleLine'
                      className='size-4.5'
                      aria-hidden='true'
                    />
                  </div>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    {feeFilterItems.map(item => (
                      <SelectItem key={item.value} value={item.value}>
                        {item.label}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </div>
            <div className='relative'>
              <Select items={rewardsFilterItems} value={rewardsFilter} onValueChange={v => v && setRewardsFilter(v)}>
                <SelectTrigger
                  id='select-rewards'
                  className='text-accent-foreground input-lg w-35 pr-4 pl-10 sm:w-45 md:rounded-none md:border-r-0 lg:w-[212.5px]'
                >
                  <div className='text-foreground pointer-events-none absolute inset-y-0 left-0 flex items-center justify-center pl-2.5 group-has-[select[disabled]]:opacity-50'>
                    <IconPlaceholder
                      lucide='GiftIcon'
                      tabler='IconGift'
                      hugeicons='GiftIcon'
                      phosphor='GiftIcon'
                      remixicon='RiGiftLine'
                      className='size-4.5'
                      aria-hidden='true'
                    />
                  </div>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    {rewardsFilterItems.map(item => (
                      <SelectItem key={item.value} value={item.value}>
                        {item.label}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </div>
            <div className='relative'>
              <Select items={bankFilterItems} value={bankFilter} onValueChange={v => v && setBankFilter(v)}>
                <SelectTrigger
                  id='select-bank'
                  className='text-accent-foreground input-lg w-35 pr-4 pl-10 sm:w-45 md:rounded-l-none lg:w-[212.5px]'
                >
                  <div className='text-foreground pointer-events-none absolute inset-y-0 left-0 flex items-center justify-center pl-2.5 group-has-[select[disabled]]:opacity-50'>
                    <IconPlaceholder
                      lucide='LandmarkIcon'
                      tabler='IconBuildingBank'
                      hugeicons='LandmarkIcon'
                      phosphor='BankIcon'
                      remixicon='RiBankLine'
                      className='size-4.5'
                      aria-hidden='true'
                    />
                  </div>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    {bankFilterItems.map(item => (
                      <SelectItem key={item.value} value={item.value}>
                        {item.label}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </div>
          </div>
          <Button size='lg' onClick={handleSearch}>
            Search Cards
          </Button>
        </div>

        {/* Comparison Table */}
        <Card className='ring-foreground/10 overflow-hidden overflow-x-auto py-0 shadow-none'>
          <table className='w-full'>
            <thead>
              <tr className='text-muted-foreground border-b'>
                <th className='h-14 pr-2 pl-4 text-left text-sm font-medium max-lg:min-w-52'>Card</th>
                <th className='h-14 px-2 text-left text-sm font-medium max-lg:min-w-48'>Key benefits</th>
                <th className='h-14 px-2 text-center text-sm font-medium max-lg:min-w-32'>Annual fee</th>
                <th className='h-14 px-2 text-center text-sm font-medium max-lg:min-w-40'>Rewards</th>
                <th className='h-14 pr-4 pl-2 text-center text-sm font-medium max-lg:min-w-28'>Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredCards.map((card, index) => (
                <tr key={index} className='not-last:border-b'>
                  <td className='p-4 pr-2 lg:h-39.25'>
                    <img
                      src={card.image}
                      alt={`Card ${index + 1}`}
                      className='h-auto w-54.75 rounded-lg object-contain'
                    />
                  </td>
                  <td className='px-2 lg:h-39.25'>
                    <ul className='space-y-1'>
                      {card.benefits.map((benefit, i) => (
                        <li key={i} className='text-foreground flex items-center gap-1.5 text-base'>
                          <IconPlaceholder
                            lucide='CheckIcon'
                            tabler='IconCheck'
                            hugeicons='Tick02Icon'
                            phosphor='CheckIcon'
                            remixicon='RiCheckLine'
                            className='size-4.5 shrink-0'
                          />
                          {benefit}
                        </li>
                      ))}
                    </ul>
                  </td>
                  <td className='px-2 text-center lg:h-39.25'>
                    <span className='text-card-foreground text-center text-2xl font-semibold'>{card.annualFee}</span>
                  </td>
                  <td className='px-2 lg:h-39.25'>
                    <div className='space-y-0.5 text-center'>
                      <div className='text-xl font-medium'>{card.rewardTitle}</div>
                      <div className='text-muted-foreground text-base'>{card.rewardDescription}</div>
                    </div>
                  </td>
                  <td className='pr-4 pl-2 text-center lg:h-39.25'>
                    <Button size='lg'>Apply Now</Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      </div>
    </div>
  )
}

export default CompareUILib
