import { Card } from '@/components/ui/card'

import CampaignRollupDatatable, {
  type CampaignLine
} from '@/components/shadcn-studio/blocks/datatable-expansion-02/datatable-expansion-02'

const campaignLines: CampaignLine[] = [
  {
    id: 'cmp-01',
    name: 'Spring Sale Search Blitz',
    channel: 'search',
    status: 'active',
    spend: 5300,
    clicks: 6700,
    conversions: 405,
    trend: { spend: 8, clicks: 15, conversions: 22 },
    subRows: [
      {
        id: 'cmp-01-1',
        name: 'Branded Keywords',
        channel: 'search',
        status: 'active',
        spend: 3200,
        clicks: 4100,
        conversions: 310
      },
      {
        id: 'cmp-01-2',
        name: 'Competitor Keywords',
        channel: 'search',
        status: 'active',
        spend: 2100,
        clicks: 2600,
        conversions: 95
      }
    ]
  },
  {
    id: 'cmp-02',
    name: 'Retarget — Cart Abandoners',
    channel: 'display',
    status: 'active',
    spend: 4400,
    clicks: 24600,
    conversions: 305,
    trend: { spend: -4, clicks: 6, conversions: -9 },
    subRows: [
      {
        id: 'cmp-02-1',
        name: 'Display Network — 7 Day Window',
        channel: 'display',
        status: 'active',
        spend: 1800,
        clicks: 9200,
        conversions: 140
      },
      {
        id: 'cmp-02-2',
        name: 'Display Network — 30 Day Window',
        channel: 'display',
        status: 'active',
        spend: 2600,
        clicks: 15400,
        conversions: 165
      }
    ]
  },
  {
    id: 'cmp-03',
    name: 'Summer Launch Social',
    channel: 'social',
    status: 'paused',
    spend: 7400,
    clicks: 29300,
    conversions: 380,
    trend: { spend: 12, clicks: 3, conversions: -11 },
    subRows: [
      {
        id: 'cmp-03-1',
        name: 'Instagram Reels',
        channel: 'social',
        status: 'paused',
        spend: 4100,
        clicks: 18200,
        conversions: 220
      },
      {
        id: 'cmp-03-2',
        name: 'Facebook Feed',
        channel: 'social',
        status: 'paused',
        spend: 3300,
        clicks: 11100,
        conversions: 160
      }
    ]
  },
  {
    id: 'cmp-04',
    name: 'Newsletter Win-back',
    channel: 'email',
    status: 'active',
    spend: 830,
    clicks: 3500,
    conversions: 129,
    trend: { spend: 2, clicks: 18, conversions: 25 },
    subRows: [
      {
        id: 'cmp-04-1',
        name: 'Lapsed 90 Days',
        channel: 'email',
        status: 'active',
        spend: 450,
        clicks: 2100,
        conversions: 88
      },
      {
        id: 'cmp-04-2',
        name: 'Lapsed 180 Days',
        channel: 'email',
        status: 'active',
        spend: 380,
        clicks: 1400,
        conversions: 41
      }
    ]
  },
  {
    id: 'cmp-05',
    name: 'Holiday Teaser 2025',
    channel: 'social',
    status: 'ended',
    spend: 4100,
    clicks: 24100,
    conversions: 143,
    trend: { spend: -18, clicks: -22, conversions: -35 },
    subRows: [
      {
        id: 'cmp-05-1',
        name: 'TikTok Spark Ads',
        channel: 'social',
        status: 'ended',
        spend: 2900,
        clicks: 16800,
        conversions: 95
      },
      {
        id: 'cmp-05-2',
        name: 'Pinterest Idea Pins',
        channel: 'social',
        status: 'ended',
        spend: 1200,
        clicks: 7300,
        conversions: 48
      }
    ]
  },
  {
    id: 'cmp-06',
    name: 'Black Friday Mega Sale',
    channel: 'search',
    status: 'active',
    spend: 9200,
    clicks: 41200,
    conversions: 980,
    trend: { spend: 31, clicks: 28, conversions: 40 },
    subRows: [
      {
        id: 'cmp-06-1',
        name: 'Shopping Ads',
        channel: 'search',
        status: 'active',
        spend: 5200,
        clicks: 24000,
        conversions: 560
      },
      {
        id: 'cmp-06-2',
        name: 'Branded Search Surge',
        channel: 'search',
        status: 'active',
        spend: 4000,
        clicks: 17200,
        conversions: 420
      }
    ]
  },
  {
    id: 'cmp-07',
    name: 'Evergreen Brand Awareness',
    channel: 'display',
    status: 'paused',
    spend: 2600,
    clicks: 18500,
    conversions: 60,
    trend: { spend: -6, clicks: -2, conversions: -15 },
    subRows: [
      {
        id: 'cmp-07-1',
        name: 'Banner Network A',
        channel: 'display',
        status: 'paused',
        spend: 1400,
        clicks: 9800,
        conversions: 32
      },
      {
        id: 'cmp-07-2',
        name: 'Banner Network B',
        channel: 'display',
        status: 'paused',
        spend: 1200,
        clicks: 8700,
        conversions: 28
      }
    ]
  },
  {
    id: 'cmp-08',
    name: 'Referral Partner Push',
    channel: 'email',
    status: 'draft',
    spend: 0,
    clicks: 0,
    conversions: 0
  },
  {
    id: 'cmp-09',
    name: 'Influencer Collab Q1',
    channel: 'social',
    status: 'active',
    spend: 6100,
    clicks: 33400,
    conversions: 210,
    trend: { spend: 14, clicks: 9, conversions: 5 },
    subRows: [
      {
        id: 'cmp-09-1',
        name: 'YouTube Pre-roll',
        channel: 'social',
        status: 'active',
        spend: 3600,
        clicks: 19800,
        conversions: 130
      },
      {
        id: 'cmp-09-2',
        name: 'Creator UGC Posts',
        channel: 'social',
        status: 'active',
        spend: 2500,
        clicks: 13600,
        conversions: 80
      }
    ]
  },
  {
    id: 'cmp-10',
    name: 'Loyalty Member Exclusive',
    channel: 'email',
    status: 'active',
    spend: 540,
    clicks: 2900,
    conversions: 210,
    trend: { spend: 5, clicks: 11, conversions: 19 },
    subRows: [
      {
        id: 'cmp-10-1',
        name: 'VIP Tier Email',
        channel: 'email',
        status: 'active',
        spend: 300,
        clicks: 1600,
        conversions: 130
      },
      {
        id: 'cmp-10-2',
        name: 'Standard Tier Email',
        channel: 'email',
        status: 'active',
        spend: 240,
        clicks: 1300,
        conversions: 80
      }
    ]
  },
  {
    id: 'cmp-11',
    name: 'Spring Catalog Refresh',
    channel: 'search',
    status: 'ended',
    spend: 3100,
    clicks: 15200,
    conversions: 88,
    trend: { spend: -10, clicks: -14, conversions: -20 },
    subRows: [
      {
        id: 'cmp-11-1',
        name: 'Category Keywords',
        channel: 'search',
        status: 'ended',
        spend: 1900,
        clicks: 9400,
        conversions: 54
      },
      {
        id: 'cmp-11-2',
        name: 'Long-tail Search',
        channel: 'search',
        status: 'ended',
        spend: 1200,
        clicks: 5800,
        conversions: 34
      }
    ]
  },
  {
    id: 'cmp-12',
    name: 'Mobile App Install Push',
    channel: 'social',
    status: 'active',
    spend: 5400,
    clicks: 38700,
    conversions: 640,
    trend: { spend: 22, clicks: 19, conversions: 33 },
    subRows: [
      {
        id: 'cmp-12-1',
        name: 'TikTok App Ads',
        channel: 'social',
        status: 'active',
        spend: 3100,
        clicks: 22400,
        conversions: 380
      },
      {
        id: 'cmp-12-2',
        name: 'Instagram Story Ads',
        channel: 'social',
        status: 'active',
        spend: 2300,
        clicks: 16300,
        conversions: 260
      }
    ]
  },
  {
    id: 'cmp-13',
    name: 'Back to School Search',
    channel: 'search',
    status: 'active',
    spend: 4700,
    clicks: 19800,
    conversions: 310,
    trend: { spend: 9, clicks: 12, conversions: 17 },
    subRows: [
      {
        id: 'cmp-13-1',
        name: 'Backpacks & Supplies',
        channel: 'search',
        status: 'active',
        spend: 2600,
        clicks: 11200,
        conversions: 190
      },
      {
        id: 'cmp-13-2',
        name: 'Tech Essentials',
        channel: 'search',
        status: 'active',
        spend: 2100,
        clicks: 8600,
        conversions: 120
      }
    ]
  },
  {
    id: 'cmp-14',
    name: 'Abandoned Browse Retarget',
    channel: 'display',
    status: 'active',
    spend: 3300,
    clicks: 21100,
    conversions: 175,
    trend: { spend: 6, clicks: 10, conversions: 4 },
    subRows: [
      {
        id: 'cmp-14-1',
        name: 'Product Viewers — 14 Day',
        channel: 'display',
        status: 'active',
        spend: 1900,
        clicks: 12400,
        conversions: 105
      },
      {
        id: 'cmp-14-2',
        name: 'Category Browsers — 30 Day',
        channel: 'display',
        status: 'active',
        spend: 1400,
        clicks: 8700,
        conversions: 70
      }
    ]
  },
  {
    id: 'cmp-15',
    name: 'New Year Resolution Push',
    channel: 'social',
    status: 'ended',
    spend: 5800,
    clicks: 31200,
    conversions: 290,
    trend: { spend: -9, clicks: -5, conversions: -18 },
    subRows: [
      {
        id: 'cmp-15-1',
        name: 'Facebook Carousel',
        channel: 'social',
        status: 'ended',
        spend: 3400,
        clicks: 18600,
        conversions: 170
      },
      {
        id: 'cmp-15-2',
        name: 'Instagram Explore',
        channel: 'social',
        status: 'ended',
        spend: 2400,
        clicks: 12600,
        conversions: 120
      }
    ]
  },
  {
    id: 'cmp-16',
    name: 'Abandoned Cart Email Series',
    channel: 'email',
    status: 'active',
    spend: 410,
    clicks: 2400,
    conversions: 160,
    trend: { spend: 3, clicks: 14, conversions: 21 },
    subRows: [
      {
        id: 'cmp-16-1',
        name: '1 Hour Reminder',
        channel: 'email',
        status: 'active',
        spend: 210,
        clicks: 1300,
        conversions: 95
      },
      {
        id: 'cmp-16-2',
        name: '24 Hour Follow-up',
        channel: 'email',
        status: 'active',
        spend: 200,
        clicks: 1100,
        conversions: 65
      }
    ]
  },
  {
    id: 'cmp-17',
    name: 'Flash Sale Weekend',
    channel: 'search',
    status: 'paused',
    spend: 6200,
    clicks: 27400,
    conversions: 520,
    trend: { spend: 18, clicks: 21, conversions: 2 },
    subRows: [
      {
        id: 'cmp-17-1',
        name: 'Dynamic Search Ads',
        channel: 'search',
        status: 'paused',
        spend: 3700,
        clicks: 16200,
        conversions: 310
      },
      {
        id: 'cmp-17-2',
        name: 'Shopping Feed Boost',
        channel: 'search',
        status: 'paused',
        spend: 2500,
        clicks: 11200,
        conversions: 210
      }
    ]
  },
  {
    id: 'cmp-18',
    name: 'Podcast Sponsorship Drive',
    channel: 'display',
    status: 'draft',
    spend: 0,
    clicks: 0,
    conversions: 0
  },
  {
    id: 'cmp-19',
    name: 'Customer Review Request',
    channel: 'email',
    status: 'active',
    spend: 190,
    clicks: 980,
    conversions: 64,
    trend: { spend: 1, clicks: 7, conversions: 10 },
    subRows: [
      {
        id: 'cmp-19-1',
        name: 'Post-Purchase 7 Day',
        channel: 'email',
        status: 'active',
        spend: 110,
        clicks: 560,
        conversions: 38
      },
      {
        id: 'cmp-19-2',
        name: 'Post-Purchase 30 Day',
        channel: 'email',
        status: 'active',
        spend: 80,
        clicks: 420,
        conversions: 26
      }
    ]
  },
  {
    id: 'cmp-20',
    name: 'Creator Affiliate Program',
    channel: 'social',
    status: 'active',
    spend: 4900,
    clicks: 26800,
    conversions: 230,
    trend: { spend: 16, clicks: 8, conversions: 6 },
    subRows: [
      {
        id: 'cmp-20-1',
        name: 'YouTube Integrations',
        channel: 'social',
        status: 'active',
        spend: 2900,
        clicks: 15400,
        conversions: 140
      },
      {
        id: 'cmp-20-2',
        name: 'TikTok Creator Fund',
        channel: 'social',
        status: 'active',
        spend: 2000,
        clicks: 11400,
        conversions: 90
      }
    ]
  }
]

const DataTablePreview = () => {
  return (
    <div className='py-6 2xl:py-24'>
      <div className='mx-auto max-w-7xl max-xl:mx-6'>
        <Card className='mx-auto w-full py-0'>
          <CampaignRollupDatatable data={campaignLines} />
        </Card>
      </div>
    </div>
  )
}

export default DataTablePreview
