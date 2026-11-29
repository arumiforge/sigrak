// Component Imports
import KanbanApp02 from '@/components/shadcn-studio/blocks/kanban-app-02/kanban-app-02'
import {
  COMPANY_OWNERS,
  type Company,
  type CompanyIndustry,
  type CompanyOwner,
  type KanbanAppData
} from '@/components/shadcn-studio/blocks/kanban-app-02/content/company-configs'

const LOGO_BASE_URL = 'https://cdn.shadcnstudio.com/ss-assets/brand-logo'

const owner = (index: number): CompanyOwner | undefined => COMPANY_OWNERS[index]

// [name, domain, logoKey, industry, status, employees, arrThousands, city, country, ownerIndex, icp]
type CompanyRow = [
  string,
  string,
  string | undefined,
  CompanyIndustry,
  string,
  number,
  number,
  string,
  string,
  number | undefined,
  boolean
]

const NAMED_COMPANIES: CompanyRow[] = [
  // Prospect (4)
  [
    'Airbnb',
    'airbnb.com',
    'airbnb-icon-circle',
    'ecommerce',
    'prospect',
    6900,
    0,
    'San Francisco',
    'United States',
    2,
    false
  ],
  [
    'Notion',
    'notion.com',
    'notion-icon',
    'software',
    'prospect',
    1200,
    0,
    'San Francisco',
    'United States',
    undefined,
    false
  ],
  [
    'Amazon',
    'amazon.com',
    'amazon-logo',
    'ecommerce',
    'prospect',
    1525000,
    0,
    'Seattle',
    'United States',
    undefined,
    false
  ],
  [
    'Dropbox',
    'dropbox.com',
    'dropbox-icon-circle',
    'software',
    'prospect',
    2600,
    0,
    'San Francisco',
    'United States',
    undefined,
    false
  ],

  // Engaged (3)
  ['Airtable', 'airtable.com', undefined, 'software', 'engaged', 1000, 64, 'San Francisco', 'United States', 1, true],
  ['Snowflake', 'snowflake.com', undefined, 'software', 'engaged', 7000, 150, 'Bozeman', 'United States', 0, true],
  ['Datadog', 'datadoghq.com', undefined, 'software', 'engaged', 5000, 98, 'New York', 'United States', 2, true],

  // Customer (5)
  [
    'Anthropic',
    'anthropic.com',
    'claude-icon',
    'software',
    'customer',
    1100,
    240,
    'San Francisco',
    'United States',
    0,
    true
  ],
  [
    'Stripe',
    'stripe.com',
    undefined,
    'fintech',
    'customer',
    8000,
    180,
    'South San Francisco',
    'United States',
    0,
    true
  ],
  [
    'Google',
    'google.com',
    'google-icon',
    'software',
    'customer',
    182000,
    320,
    'Mountain View',
    'United States',
    0,
    true
  ],
  ['GitHub', 'github.com', 'github-icon', 'software', 'customer', 3500, 72, 'San Francisco', 'United States', 2, true],
  [
    'Netflix',
    'netflix.com',
    'netflix-icon-circle',
    'media',
    'customer',
    13000,
    210,
    'Los Gatos',
    'United States',
    1,
    true
  ],

  // At risk (3)
  ['Figma', 'figma.com', 'figma-icon', 'software', 'at_risk', 1300, 96, 'San Francisco', 'United States', 1, true],
  ['Shopify', 'shopify.com', 'shopify-icon-circle', 'ecommerce', 'at_risk', 8300, 130, 'Ottawa', 'Canada', 3, true],
  ['Adobe', 'adobe.com', 'adobe-logo', 'software', 'at_risk', 29000, 380, 'San Jose', 'United States', 0, true],

  // Churned (2)
  ['Meta', 'meta.com', 'meta-icon', 'media', 'churned', 76000, 0, 'Menlo Park', 'United States', 3, false],
  [
    'Salesforce',
    'salesforce.com',
    undefined,
    'software',
    'churned',
    73000,
    410,
    'San Francisco',
    'United States',
    2,
    true
  ]
]

const toCompany = (row: CompanyRow, id: string, ownerOverride?: CompanyOwner): Company => {
  const [name, domainName, logoKey, industry, status, employees, arrThousands, city, country, , icp] = row

  return {
    id,
    name,
    domainName,
    logo: logoKey ? `${LOGO_BASE_URL}/${logoKey}.png` : undefined,
    industry,
    status,
    employees,
    arr: arrThousands > 0 ? arrThousands * 1000 : undefined,
    city,
    country,
    owner: ownerOverride,
    icp
  }
}

const companies: Company[] = NAMED_COMPANIES.map((row, index) =>
  toCompany(row, `cmp_${index + 1}`, owner(row[9] ?? -1))
)

const data: KanbanAppData = {
  stages: [
    { id: 'prospect', title: 'Prospect', tone: 'neutral' },
    { id: 'engaged', title: 'Engaged', tone: 'info' },
    { id: 'customer', title: 'Customer', tone: 'success' },
    { id: 'at_risk', title: 'At risk', tone: 'warning' },
    { id: 'churned', title: 'Churned', tone: 'danger' }
  ],
  companies
}

const KanbanApp02Page = () => {
  return <KanbanApp02 data={data} />
}

export default KanbanApp02Page
