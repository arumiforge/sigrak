import { Card } from '@/components/ui/card'

import ProjectBudget, {
  type BudgetNode
} from '@/components/shadcn-studio/blocks/datatable-grouping-03/datatable-grouping-03'

const avatar = (id: number) => `https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-${id}.png`

const budgetTree: BudgetNode[] = [
  {
    id: 'WS-1',
    name: 'Platform Foundation',
    owner: { name: 'Priya Shah', avatar: avatar(76) },
    children: [
      {
        id: 'EP-11',
        name: 'Authentication revamp',
        owner: { name: 'Declan Wu', avatar: avatar(74) },
        children: [
          {
            id: 'TK-111',
            name: 'SSO provider migration',
            owner: { name: 'Hugo Fischer', avatar: avatar(77) },
            children: [
              {
                id: 'SS-1111',
                name: 'SAML metadata export',
                owner: { name: 'Hugo Fischer', avatar: avatar(77) },
                planned: 12000,
                actual: 15500
              },
              {
                id: 'SS-1112',
                name: 'Session token rotation',
                owner: { name: 'Amelia Wright', avatar: avatar(80) },
                planned: 18000,
                actual: 19200
              },
              {
                id: 'SS-1113',
                name: 'Admin console SSO toggle',
                owner: { name: 'Owen Blake', avatar: avatar(83) },
                planned: 12000,
                actual: 12800
              }
            ]
          },
          {
            id: 'TK-112',
            name: 'MFA rollout',
            owner: { name: 'Ana Ferreira', avatar: avatar(81) },
            planned: 18000,
            actual: 16200
          }
        ]
      },
      {
        id: 'EP-12',
        name: 'Data pipeline',
        owner: { name: 'Marco Lidl', avatar: avatar(75) },
        children: [
          {
            id: 'TK-121',
            name: 'Event ingestion service',
            owner: { name: 'Theo Chen', avatar: avatar(78) },
            children: [
              {
                id: 'SS-1211',
                name: 'Kafka topic setup',
                owner: { name: 'Kenji Mori', avatar: avatar(79) },
                planned: 16000,
                actual: 14000
              },
              {
                id: 'SS-1212',
                name: 'Schema registry',
                owner: { name: 'Marco Lidl', avatar: avatar(75) },
                planned: 20000,
                actual: 15000
              },
              {
                id: 'SS-1213',
                name: 'Backfill jobs',
                owner: { name: 'Sara Whitfield', avatar: avatar(84) },
                planned: 20000,
                actual: 9000
              }
            ]
          },
          {
            id: 'TK-122',
            name: 'Warehouse schema v2',
            owner: { name: 'Kenji Mori', avatar: avatar(79) },
            planned: 24000,
            actual: 24800
          }
        ]
      }
    ]
  },
  {
    id: 'WS-2',
    name: 'Growth Experiments',
    owner: { name: 'Keira Lawson', avatar: avatar(82) },
    children: [
      {
        id: 'EP-21',
        name: 'Onboarding redesign',
        owner: { name: 'Sara Whitfield', avatar: avatar(84) },
        children: [
          {
            id: 'TK-211',
            name: 'Checklist UI',
            owner: { name: 'Yuki Tanaka', avatar: avatar(85) },
            planned: 22000,
            actual: 9000
          },
          {
            id: 'TK-212',
            name: 'Email drip sequence',
            owner: { name: 'Hana Kim', avatar: avatar(86) },
            children: [
              {
                id: 'SS-2121',
                name: 'Welcome series copy',
                owner: { name: 'Yuki Tanaka', avatar: avatar(85) },
                planned: 4000,
                actual: 6200
              },
              {
                id: 'SS-2122',
                name: 'Trial reminder emails',
                owner: { name: 'Keira Lawson', avatar: avatar(82) },
                planned: 5500,
                actual: 5000
              }
            ]
          }
        ]
      },
      {
        id: 'EP-22',
        name: 'Pricing tests',
        owner: { name: 'Owen Blake', avatar: avatar(83) },
        children: [
          {
            id: 'TK-221',
            name: 'Price page variants',
            owner: { name: 'Carlos Mendes', avatar: avatar(88) },
            planned: 15000,
            actual: 6100
          }
        ]
      }
    ]
  },
  {
    id: 'WS-3',
    name: 'Mobile App',
    owner: { name: 'Tom Eriksen', avatar: avatar(89) },
    children: [
      {
        id: 'EP-31',
        name: 'iOS release',
        owner: { name: 'Ivan Petrov', avatar: avatar(90) },
        children: [
          {
            id: 'TK-311',
            name: 'Push notification fixes',
            owner: { name: 'Dev Raman', avatar: avatar(93) },
            planned: 12000,
            actual: 12000
          },
          {
            id: 'TK-312',
            name: 'Widget support',
            owner: { name: 'Ruth Adeyemi', avatar: avatar(87) },
            children: [
              {
                id: 'SS-3121',
                name: 'Home screen widget',
                owner: { name: 'Ruth Adeyemi', avatar: avatar(87) },
                planned: 18000,
                actual: 9000
              },
              {
                id: 'SS-3122',
                name: 'Lock screen widget',
                owner: { name: 'Dev Raman', avatar: avatar(93) },
                planned: 13000,
                actual: 5500
              }
            ]
          }
        ]
      },
      {
        id: 'EP-32',
        name: 'Android parity',
        owner: { name: 'Declan Wu', avatar: avatar(74) },
        children: [
          {
            id: 'TK-321',
            name: 'Offline mode',
            owner: { name: 'Hugo Fischer', avatar: avatar(77) },
            planned: 27000,
            actual: 0
          }
        ]
      }
    ]
  }
]

const ProjectBudgetPreview = () => {
  return (
    <div className='py-6 2xl:py-24'>
      <div className='mx-auto max-w-7xl max-xl:mx-6'>
        <Card className='mx-auto w-full py-0'>
          <ProjectBudget data={budgetTree} />
        </Card>
      </div>
    </div>
  )
}

export default ProjectBudgetPreview
