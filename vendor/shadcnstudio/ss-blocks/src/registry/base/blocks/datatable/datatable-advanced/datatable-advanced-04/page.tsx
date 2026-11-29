import { Card } from '@/components/ui/card'

import RegionalSalesDatatable, {
  type RegionNode
} from '@/components/shadcn-studio/blocks/datatable-advanced-04/datatable-advanced-04'

const regionData: RegionNode[] = [
  {
    id: 'reg-northeast',
    name: 'Northeast',
    states: [
      {
        id: 'st-northeast-new-york',
        name: 'New York',
        stores: [
          {
            id: 'sto-st-northeast-new-york-manhattan',
            name: 'Manhattan Store',
            city: 'Manhattan',
            revenue: 237300,
            units: 2814,
            target: 156200,
            manager: {
              name: 'Priya Nair',
              avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-76.png',
              avatarFallback: 'PN'
            }
          },
          {
            id: 'sto-st-northeast-new-york-brooklyn',
            name: 'Brooklyn Store',
            city: 'Brooklyn',
            revenue: 155800,
            units: 1868,
            target: 101600,
            manager: {
              name: 'Marcus Allen',
              avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-74.png',
              avatarFallback: 'MA'
            }
          },
          {
            id: 'sto-st-northeast-new-york-albany',
            name: 'Albany Store',
            city: 'Albany',
            revenue: 96800,
            units: 912,
            target: 53200,
            manager: {
              name: 'Elena Garcia',
              avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-80.png',
              avatarFallback: 'EG'
            }
          },
          {
            id: 'sto-st-northeast-new-york-rochester',
            name: 'Rochester Store',
            city: 'Rochester',
            revenue: 106400,
            units: 1008,
            target: 77200,
            manager: {
              name: 'Jordan Lee',
              avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-75.png',
              avatarFallback: 'JL'
            }
          }
        ]
      },
      {
        id: 'st-northeast-massachusetts',
        name: 'Massachusetts',
        stores: [
          {
            id: 'sto-st-northeast-massachusetts-boston',
            name: 'Boston Store',
            city: 'Boston',
            revenue: 135700,
            units: 1621,
            target: 136400,
            manager: {
              name: 'Nathaniel Cole',
              avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-77.png',
              avatarFallback: 'NC'
            }
          },
          {
            id: 'sto-st-northeast-massachusetts-cambridge',
            name: 'Cambridge Store',
            city: 'Cambridge',
            revenue: 66000,
            units: 708,
            target: 65700,
            manager: {
              name: 'Ava Thompson',
              avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-81.png',
              avatarFallback: 'AT'
            }
          },
          {
            id: 'sto-st-northeast-massachusetts-worcester',
            name: 'Worcester Store',
            city: 'Worcester',
            revenue: 76000,
            units: 723,
            target: 75200,
            manager: {
              name: 'Omar Haddad',
              avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-78.png',
              avatarFallback: 'OH'
            }
          }
        ]
      },
      {
        id: 'st-northeast-pennsylvania',
        name: 'Pennsylvania',
        stores: [
          {
            id: 'sto-st-northeast-pennsylvania-philadelphia',
            name: 'Philadelphia Store',
            city: 'Philadelphia',
            revenue: 127200,
            units: 1476,
            target: 127200,
            manager: {
              name: 'Sofia Rossi',
              avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-82.png',
              avatarFallback: 'SR'
            }
          },
          {
            id: 'sto-st-northeast-pennsylvania-pittsburgh',
            name: 'Pittsburgh Store',
            city: 'Pittsburgh',
            revenue: 82500,
            units: 961,
            target: 86600,
            manager: {
              name: 'Derek Walsh',
              avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-79.png',
              avatarFallback: 'DW'
            }
          },
          {
            id: 'sto-st-northeast-pennsylvania-allentown',
            name: 'Allentown Store',
            city: 'Allentown',
            revenue: 127700,
            units: 1090,
            target: 124300,
            manager: {
              name: 'Mei Lin Chen',
              avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-84.png',
              avatarFallback: 'MC'
            }
          }
        ]
      }
    ]
  },
  {
    id: 'reg-southeast',
    name: 'Southeast',
    states: [
      {
        id: 'st-southeast-florida',
        name: 'Florida',
        stores: [
          {
            id: 'sto-st-southeast-florida-miami',
            name: 'Miami Store',
            city: 'Miami',
            revenue: 76600,
            units: 566,
            target: 142000,
            manager: {
              name: 'Priya Nair',
              avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-85.png',
              avatarFallback: 'PN'
            }
          },
          {
            id: 'sto-st-southeast-florida-orlando',
            name: 'Orlando Store',
            city: 'Orlando',
            revenue: 44900,
            units: 494,
            target: 96400,
            manager: {
              name: 'Marcus Allen',
              avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-83.png',
              avatarFallback: 'MA'
            }
          },
          {
            id: 'sto-st-southeast-florida-tampa',
            name: 'Tampa Store',
            city: 'Tampa',
            revenue: 34900,
            units: 356,
            target: 67900,
            manager: {
              name: 'Elena Garcia',
              avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-86.png',
              avatarFallback: 'EG'
            }
          },
          {
            id: 'sto-st-southeast-florida-jacksonville',
            name: 'Jacksonville Store',
            city: 'Jacksonville',
            revenue: 50600,
            units: 473,
            target: 102500,
            manager: {
              name: 'Jordan Lee',
              avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-88.png',
              avatarFallback: 'JL'
            }
          }
        ]
      },
      {
        id: 'st-southeast-georgia',
        name: 'Georgia',
        stores: [
          {
            id: 'sto-st-southeast-georgia-atlanta',
            name: 'Atlanta Store',
            city: 'Atlanta',
            revenue: 35900,
            units: 341,
            target: 40800,
            manager: {
              name: 'Nathaniel Cole',
              avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-89.png',
              avatarFallback: 'NC'
            }
          },
          {
            id: 'sto-st-southeast-georgia-savannah',
            name: 'Savannah Store',
            city: 'Savannah',
            revenue: 69300,
            units: 611,
            target: 74600,
            manager: {
              name: 'Ava Thompson',
              avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-87.png',
              avatarFallback: 'AT'
            }
          },
          {
            id: 'sto-st-southeast-georgia-augusta',
            name: 'Augusta Store',
            city: 'Augusta',
            revenue: 158200,
            units: 1576,
            target: 145900,
            manager: {
              name: 'Omar Haddad',
              avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-90.png',
              avatarFallback: 'OH'
            }
          }
        ]
      },
      {
        id: 'st-southeast-north-carolina',
        name: 'North Carolina',
        stores: [
          {
            id: 'sto-st-southeast-north-carolina-charlotte',
            name: 'Charlotte Store',
            city: 'Charlotte',
            revenue: 124500,
            units: 911,
            target: 240500,
            manager: {
              name: 'Sofia Rossi',
              avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-91.png',
              avatarFallback: 'SR'
            }
          },
          {
            id: 'sto-st-southeast-north-carolina-raleigh',
            name: 'Raleigh Store',
            city: 'Raleigh',
            revenue: 69800,
            units: 835,
            target: 146100,
            manager: {
              name: 'Derek Walsh',
              avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-93.png',
              avatarFallback: 'DW'
            }
          },
          {
            id: 'sto-st-southeast-north-carolina-durham',
            name: 'Durham Store',
            city: 'Durham',
            revenue: 68800,
            units: 493,
            target: 149800,
            manager: {
              name: 'Mei Lin Chen',
              avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-92.png',
              avatarFallback: 'MC'
            }
          }
        ]
      }
    ]
  },
  {
    id: 'reg-midwest',
    name: 'Midwest',
    states: [
      {
        id: 'st-midwest-illinois',
        name: 'Illinois',
        stores: [
          {
            id: 'sto-st-midwest-illinois-chicago',
            name: 'Chicago Store',
            city: 'Chicago',
            revenue: 74900,
            units: 739,
            target: 75900,
            manager: {
              name: 'Priya Nair',
              avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-76.png',
              avatarFallback: 'PN'
            }
          },
          {
            id: 'sto-st-midwest-illinois-naperville',
            name: 'Naperville Store',
            city: 'Naperville',
            revenue: 119200,
            units: 1280,
            target: 107400,
            manager: {
              name: 'Marcus Allen',
              avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-74.png',
              avatarFallback: 'MA'
            }
          },
          {
            id: 'sto-st-midwest-illinois-springfield',
            name: 'Springfield Store',
            city: 'Springfield',
            revenue: 148600,
            units: 1431,
            target: 166600,
            manager: {
              name: 'Elena Garcia',
              avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-80.png',
              avatarFallback: 'EG'
            }
          }
        ]
      },
      {
        id: 'st-midwest-ohio',
        name: 'Ohio',
        stores: [
          {
            id: 'sto-st-midwest-ohio-columbus',
            name: 'Columbus Store',
            city: 'Columbus',
            revenue: 80000,
            units: 828,
            target: 67800,
            manager: {
              name: 'Jordan Lee',
              avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-75.png',
              avatarFallback: 'JL'
            }
          },
          {
            id: 'sto-st-midwest-ohio-cleveland',
            name: 'Cleveland Store',
            city: 'Cleveland',
            revenue: 111700,
            units: 988,
            target: 117000,
            manager: {
              name: 'Nathaniel Cole',
              avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-77.png',
              avatarFallback: 'NC'
            }
          },
          {
            id: 'sto-st-midwest-ohio-cincinnati',
            name: 'Cincinnati Store',
            city: 'Cincinnati',
            revenue: 178400,
            units: 1475,
            target: 166500,
            manager: {
              name: 'Ava Thompson',
              avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-81.png',
              avatarFallback: 'AT'
            }
          },
          {
            id: 'sto-st-midwest-ohio-toledo',
            name: 'Toledo Store',
            city: 'Toledo',
            revenue: 87700,
            units: 1032,
            target: 74800,
            manager: {
              name: 'Omar Haddad',
              avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-78.png',
              avatarFallback: 'OH'
            }
          }
        ]
      },
      {
        id: 'st-midwest-michigan',
        name: 'Michigan',
        stores: [
          {
            id: 'sto-st-midwest-michigan-detroit',
            name: 'Detroit Store',
            city: 'Detroit',
            revenue: 61400,
            units: 675,
            target: 55200,
            manager: {
              name: 'Sofia Rossi',
              avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-82.png',
              avatarFallback: 'SR'
            }
          },
          {
            id: 'sto-st-midwest-michigan-grand-rapids',
            name: 'Grand Rapids Store',
            city: 'Grand Rapids',
            revenue: 77500,
            units: 691,
            target: 78500,
            manager: {
              name: 'Derek Walsh',
              avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-79.png',
              avatarFallback: 'DW'
            }
          },
          {
            id: 'sto-st-midwest-michigan-ann-arbor',
            name: 'Ann Arbor Store',
            city: 'Ann Arbor',
            revenue: 98200,
            units: 1122,
            target: 108100,
            manager: {
              name: 'Mei Lin Chen',
              avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-84.png',
              avatarFallback: 'MC'
            }
          }
        ]
      }
    ]
  },
  {
    id: 'reg-west',
    name: 'West',
    states: [
      {
        id: 'st-west-california',
        name: 'California',
        stores: [
          {
            id: 'sto-st-west-california-los-angeles',
            name: 'Los Angeles Store',
            city: 'Los Angeles',
            revenue: 138600,
            units: 1291,
            target: 153100,
            manager: {
              name: 'Priya Nair',
              avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-85.png',
              avatarFallback: 'PN'
            }
          },
          {
            id: 'sto-st-west-california-san-francisco',
            name: 'San Francisco Store',
            city: 'San Francisco',
            revenue: 174200,
            units: 1442,
            target: 173500,
            manager: {
              name: 'Marcus Allen',
              avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-83.png',
              avatarFallback: 'MA'
            }
          },
          {
            id: 'sto-st-west-california-san-diego',
            name: 'San Diego Store',
            city: 'San Diego',
            revenue: 107800,
            units: 1040,
            target: 104400,
            manager: {
              name: 'Elena Garcia',
              avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-86.png',
              avatarFallback: 'EG'
            }
          },
          {
            id: 'sto-st-west-california-sacramento',
            name: 'Sacramento Store',
            city: 'Sacramento',
            revenue: 108100,
            units: 1182,
            target: 123700,
            manager: {
              name: 'Jordan Lee',
              avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-88.png',
              avatarFallback: 'JL'
            }
          }
        ]
      },
      {
        id: 'st-west-washington',
        name: 'Washington',
        stores: [
          {
            id: 'sto-st-west-washington-seattle',
            name: 'Seattle Store',
            city: 'Seattle',
            revenue: 73200,
            units: 850,
            target: 73100,
            manager: {
              name: 'Nathaniel Cole',
              avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-89.png',
              avatarFallback: 'NC'
            }
          },
          {
            id: 'sto-st-west-washington-tacoma',
            name: 'Tacoma Store',
            city: 'Tacoma',
            revenue: 124400,
            units: 908,
            target: 126200,
            manager: {
              name: 'Ava Thompson',
              avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-87.png',
              avatarFallback: 'AT'
            }
          },
          {
            id: 'sto-st-west-washington-spokane',
            name: 'Spokane Store',
            city: 'Spokane',
            revenue: 68400,
            units: 740,
            target: 63700,
            manager: {
              name: 'Omar Haddad',
              avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-90.png',
              avatarFallback: 'OH'
            }
          }
        ]
      },
      {
        id: 'st-west-arizona',
        name: 'Arizona',
        stores: [
          {
            id: 'sto-st-west-arizona-phoenix',
            name: 'Phoenix Store',
            city: 'Phoenix',
            revenue: 174700,
            units: 1611,
            target: 146800,
            manager: {
              name: 'Sofia Rossi',
              avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-91.png',
              avatarFallback: 'SR'
            }
          },
          {
            id: 'sto-st-west-arizona-tucson',
            name: 'Tucson Store',
            city: 'Tucson',
            revenue: 118600,
            units: 855,
            target: 114800,
            manager: {
              name: 'Derek Walsh',
              avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-93.png',
              avatarFallback: 'DW'
            }
          },
          {
            id: 'sto-st-west-arizona-mesa',
            name: 'Mesa Store',
            city: 'Mesa',
            revenue: 97400,
            units: 1099,
            target: 103500,
            manager: {
              name: 'Mei Lin Chen',
              avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-92.png',
              avatarFallback: 'MC'
            }
          }
        ]
      }
    ]
  }
]

const DataTablePreview = () => {
  return (
    <div className='py-6 2xl:py-24'>
      <div className='mx-auto max-w-7xl max-xl:mx-6'>
        <Card className='mx-auto w-full rounded-lg py-0'>
          <RegionalSalesDatatable data={regionData} />
        </Card>
      </div>
    </div>
  )
}

export default DataTablePreview
