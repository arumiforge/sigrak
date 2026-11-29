import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Card } from '@/components/ui/card'

import CourseDatatable, {
  type Item
} from '@/components/shadcn-studio/blocks/datatable-example-02/datatable-example-02'

import FacebookIcon from '@/assets/svg/facebook-icon'
import FigmaIcon from '@/assets/svg/figma-icon'

const courseData: Item[] = [
  {
    id: '1',
    course: 'UI/UX design',
    courseIcon: <FigmaIcon />,
    tutor: 'John cartal',
    tutorImage: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-74.png',
    tutorFallback: 'JC',
    time: '19h 17m',
    stats: { users: 14, textMaterial: 23, videos: 26 },
    totalModules: 100,
    completedModules: 0,
    rating: 4.5,
    reviewCount: 128
  },
  {
    id: '2',
    course: 'Web development',
    courseIcon: (
      <IconPlaceholder
        lucide='CodeXmlIcon'
        tabler='IconCode'
        hugeicons='SourceCodeIcon'
        phosphor='Code'
        remixicon='RiCodeSSlashLine'
      />
    ),
    tutor: 'Sara Mitchell',
    tutorImage: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-76.png',
    tutorFallback: 'SM',
    time: '20h 5m',
    stats: { users: 15, textMaterial: 24, videos: 27 },
    totalModules: 50,
    completedModules: 11,
    rating: 4.0,
    reviewCount: 342
  },
  {
    id: '3',
    course: 'Product management',
    courseIcon: (
      <IconPlaceholder
        lucide='LayoutPanelTopIcon'
        tabler='IconLayout'
        hugeicons='LayoutPanelTop'
        phosphor='LayoutIcon'
        remixicon='RiLayoutTopLine'
      />
    ),
    tutor: 'Alex Johnson',
    tutorImage: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-75.png',
    tutorFallback: 'AJ',
    time: '21h 38m',
    stats: { users: 16, textMaterial: 25, videos: 28 },
    totalModules: 10,
    completedModules: 10,
    rating: 3.5,
    reviewCount: 87
  },
  {
    id: '4',
    course: 'Graphic design',
    courseIcon: (
      <IconPlaceholder
        lucide='PenToolIcon'
        tabler='IconBallpen'
        hugeicons='PenTool03Icon'
        phosphor='PenNibIcon'
        remixicon='RiPenNibLine'
      />
    ),
    tutor: 'Emily Chen',
    tutorImage: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-80.png',
    tutorFallback: 'EC',
    time: '22h 12m',
    stats: { users: 17, textMaterial: 26, videos: 29 },
    totalModules: 50,
    completedModules: 0,
    rating: 4.8,
    reviewCount: 512
  },
  {
    id: '5',
    course: 'Data analysis',
    courseIcon: (
      <IconPlaceholder
        lucide='BrainCircuitIcon'
        tabler='IconBrain'
        hugeicons='AiBrain04Icon'
        phosphor='HeadCircuitIcon'
        remixicon='RiBrainLine'
      />
    ),
    tutor: 'Mark Robinson',
    tutorImage: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-77.png',
    tutorFallback: 'MR',
    time: '23h 45m',
    stats: { users: 18, textMaterial: 27, videos: 30 },
    totalModules: 100,
    completedModules: 76,
    rating: 4.2,
    reviewCount: 234
  },
  {
    id: '6',
    course: 'Science of critical thinking',
    courseIcon: (
      <IconPlaceholder
        lucide='AtomIcon'
        tabler='IconAtom'
        hugeicons='Atom02Icon'
        phosphor='AtomIcon'
        remixicon='RiAtomLine'
      />
    ),
    tutor: 'Sophia Lee',
    tutorImage: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-81.png',
    tutorFallback: 'SL',
    time: '24h 30m',
    stats: { users: 19, textMaterial: 28, videos: 31 },
    totalModules: 50,
    completedModules: 50,
    rating: 3.8,
    reviewCount: 65
  },
  {
    id: '7',
    course: 'Frontend Development',
    courseIcon: (
      <IconPlaceholder
        lucide='CodeXmlIcon'
        tabler='IconCode'
        hugeicons='SourceCodeIcon'
        phosphor='Code'
        remixicon='RiCodeSSlashLine'
      />
    ),
    tutor: 'David Kim',
    tutorImage: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-78.png',
    tutorFallback: 'DK',
    time: '18h 22m',
    stats: { users: 22, textMaterial: 30, videos: 25 },
    totalModules: 30,
    completedModules: 0,
    rating: 4.6,
    reviewCount: 421
  },
  {
    id: '8',
    course: 'Mobile App Design',
    courseIcon: (
      <IconPlaceholder
        lucide='SmartphoneIcon'
        tabler='IconDeviceMobile'
        hugeicons='SmartPhone01Icon'
        phosphor='DeviceMobileCameraIcon'
        remixicon='RiSmartphoneLine'
      />
    ),
    tutor: 'Jessica Wong',
    tutorImage: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-82.png',
    tutorFallback: 'JW',
    time: '16h 45m',
    stats: { users: 20, textMaterial: 18, videos: 22 },
    totalModules: 75,
    completedModules: 30,
    rating: 4.1,
    reviewCount: 156
  },
  {
    id: '9',
    course: 'Digital Marketing',
    courseIcon: (
      <IconPlaceholder
        lucide='UsersIcon'
        tabler='IconUsers'
        hugeicons='UserMultiple03Icon'
        phosphor='UsersIcon'
        remixicon='RiGroupLine'
      />
    ),
    tutor: 'Michael Brown',
    tutorImage: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-79.png',
    tutorFallback: 'MB',
    time: '25h 15m',
    stats: { users: 35, textMaterial: 40, videos: 45 },
    totalModules: 100,
    completedModules: 100,
    rating: 3.9,
    reviewCount: 98
  },
  {
    id: '10',
    course: 'Machine Learning',
    courseIcon: (
      <IconPlaceholder
        lucide='BrainCircuitIcon'
        tabler='IconBrain'
        hugeicons='AiBrain04Icon'
        phosphor='HeadCircuitIcon'
        remixicon='RiBrainLine'
      />
    ),
    tutor: 'Dr. Sarah Williams',
    tutorImage: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-84.png',
    tutorFallback: 'SW',
    time: '35h 20m',
    stats: { users: 12, textMaterial: 55, videos: 40 },
    totalModules: 15,
    completedModules: 0,
    rating: 4.7,
    reviewCount: 389
  },
  {
    id: '11',
    course: 'Photography Basics',
    courseIcon: (
      <IconPlaceholder
        lucide='CameraIcon'
        tabler='IconCamera'
        hugeicons='Camera01Icon'
        phosphor='CameraIcon'
        remixicon='RiCameraLine'
      />
    ),
    tutor: 'Anna Davis',
    tutorImage: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-85.png',
    tutorFallback: 'AD',
    time: '12h 30m',
    stats: { users: 28, textMaterial: 15, videos: 35 },
    totalModules: 50,
    completedModules: 28,
    rating: 4.3,
    reviewCount: 267
  },
  {
    id: '12',
    course: 'Backend Development',
    courseIcon: (
      <IconPlaceholder
        lucide='CodeXmlIcon'
        tabler='IconCode'
        hugeicons='SourceCodeIcon'
        phosphor='Code'
        remixicon='RiCodeSSlashLine'
      />
    ),
    tutor: 'Robert Taylor',
    tutorImage: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-83.png',
    tutorFallback: 'RT',
    time: '28h 40m',
    stats: { users: 18, textMaterial: 45, videos: 30 },
    totalModules: 75,
    completedModules: 75,
    rating: 3.6,
    reviewCount: 45
  },
  {
    id: '13',
    course: 'Cloud Computing',
    courseIcon: (
      <IconPlaceholder
        lucide='CloudCogIcon'
        tabler='IconCloudCog'
        hugeicons='CloudMidSnowIcon'
        phosphor='Cloud'
        remixicon='RiCloudLine'
      />
    ),
    tutor: 'Lisa Anderson',
    tutorImage: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-86.png',
    tutorFallback: 'LA',
    time: '32h 15m',
    stats: { users: 15, textMaterial: 50, videos: 25 },
    totalModules: 20,
    completedModules: 0,
    rating: 4.9,
    reviewCount: 601
  },
  {
    id: '14',
    course: 'Cybersecurity Fundamentals',
    courseIcon: (
      <IconPlaceholder
        lucide='LockKeyholeIcon'
        tabler='IconLock'
        hugeicons='SquareLock02Icon'
        phosphor='LockKeyIcon'
        remixicon='RiLockLine'
      />
    ),
    tutor: 'James Wilson',
    tutorImage: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-88.png',
    tutorFallback: 'JW',
    time: '40h 0m',
    stats: { users: 10, textMaterial: 60, videos: 20 },
    totalModules: 100,
    completedModules: 35,
    rating: 4.4,
    reviewCount: 178
  },
  {
    id: '15',
    course: 'DevOps Practices',
    courseIcon: (
      <IconPlaceholder
        lucide='ServerIcon'
        tabler='IconServer'
        hugeicons='ServerStackIcon'
        phosphor='HardDrivesIcon'
        remixicon='RiServerLine'
      />
    ),
    tutor: 'Maria Garcia',
    tutorImage: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-87.png',
    tutorFallback: 'MG',
    time: '30h 25m',
    stats: { users: 13, textMaterial: 35, videos: 28 },
    totalModules: 50,
    completedModules: 50,
    rating: 4.0,
    reviewCount: 92
  },
  {
    id: '16',
    course: 'Database Design',
    courseIcon: (
      <IconPlaceholder
        lucide='DatabaseIcon'
        tabler='IconDatabase'
        hugeicons='DatabaseIcon'
        phosphor='DatabaseIcon'
        remixicon='RiDatabase2Line'
      />
    ),
    tutor: 'Kevin Martinez',
    tutorImage: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-89.png',
    tutorFallback: 'KM',
    time: '26h 50m',
    stats: { users: 16, textMaterial: 42, videos: 18 },
    totalModules: 75,
    completedModules: 0,
    rating: 3.7,
    reviewCount: 73
  },
  {
    id: '17',
    course: 'API Development',
    courseIcon: (
      <IconPlaceholder
        lucide='FileJsonIcon'
        tabler='IconFileCode'
        hugeicons='FileCodeIcon'
        phosphor='FileCodeIcon'
        remixicon='RiFileCodeLine'
      />
    ),
    tutor: 'Rachel Thompson',
    tutorImage: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-91.png',
    tutorFallback: 'RT',
    time: '22h 35m',
    stats: { users: 19, textMaterial: 30, videos: 24 },
    totalModules: 50,
    completedModules: 32,
    rating: 4.5,
    reviewCount: 445
  },
  {
    id: '18',
    course: 'Software Testing',
    courseIcon: (
      <IconPlaceholder
        lucide='FileCogIcon'
        tabler='IconFileSettings'
        hugeicons='FileManagementIcon'
        phosphor='FileLockIcon'
        remixicon='RiFileSettingsLine'
      />
    ),
    tutor: 'Daniel Lee',
    tutorImage: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-90.png',
    tutorFallback: 'DL',
    time: '20h 10m',
    stats: { users: 21, textMaterial: 25, videos: 30 },
    totalModules: 30,
    completedModules: 30,
    rating: 4.2,
    reviewCount: 203
  },
  {
    id: '19',
    course: 'Agile Methodology',
    courseIcon: (
      <IconPlaceholder
        lucide='NetworkIcon'
        tabler='IconSitemap'
        hugeicons='HierarchySquare02Icon'
        phosphor='NetworkIcon'
        remixicon='RiNetworkLine'
      />
    ),
    tutor: 'Jennifer White',
    tutorImage: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-92.png',
    tutorFallback: 'JW',
    time: '15h 45m',
    stats: { users: 25, textMaterial: 20, videos: 15 },
    totalModules: 40,
    completedModules: 0,
    rating: 3.5,
    reviewCount: 58
  },
  {
    id: '20',
    course: 'Blockchain Technology',
    courseIcon: (
      <IconPlaceholder
        lucide='LinkIcon'
        tabler='IconLink'
        hugeicons='Link01Icon'
        phosphor='LinkIcon'
        remixicon='RiLinksLine'
      />
    ),
    tutor: 'Christopher Moore',
    tutorImage: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-93.png',
    tutorFallback: 'CM',
    time: '38h 20m',
    stats: { users: 8, textMaterial: 65, videos: 12 },
    totalModules: 100,
    completedModules: 50,
    rating: 4.8,
    reviewCount: 512
  },
  {
    id: '21',
    course: 'Game Development',
    courseIcon: (
      <IconPlaceholder
        lucide='Gamepad2Icon'
        tabler='IconDeviceGamepad2'
        hugeicons='GameController03Icon'
        phosphor='GameControllerIcon'
        remixicon='RiGamepadLine'
      />
    ),
    tutor: 'Amanda Johnson',
    tutorImage: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-76.png',
    tutorFallback: 'AJ',
    time: '45h 30m',
    stats: { users: 30, textMaterial: 40, videos: 55 },
    totalModules: 75,
    completedModules: 75,
    rating: 4.1,
    reviewCount: 134
  },
  {
    id: '22',
    course: 'AI Ethics',
    courseIcon: (
      <IconPlaceholder
        lucide='BrainCircuitIcon'
        tabler='IconBrain'
        hugeicons='AiBrain04Icon'
        phosphor='HeadCircuitIcon'
        remixicon='RiBrainLine'
      />
    ),
    tutor: 'Dr. Brian Clark',
    tutorImage: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-74.png',
    tutorFallback: 'BC',
    time: '18h 15m',
    stats: { users: 14, textMaterial: 28, videos: 20 },
    totalModules: 40,
    completedModules: 0,
    rating: 4.6,
    reviewCount: 356
  },
  {
    id: '23',
    course: 'Video Editing',
    courseIcon: (
      <IconPlaceholder
        lucide='VideoIcon'
        tabler='IconVideo'
        hugeicons='Video02Icon'
        phosphor='VideoCameraIcon'
        remixicon='RiVideoOnLine'
      />
    ),
    tutor: 'Nicole Rodriguez',
    tutorImage: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-80.png',
    tutorFallback: 'NR',
    time: '24h 45m',
    stats: { users: 32, textMaterial: 15, videos: 45 },
    totalModules: 10,
    completedModules: 2,
    rating: 3.8,
    reviewCount: 81
  },
  {
    id: '24',
    course: 'Content Writing',
    courseIcon: (
      <IconPlaceholder
        lucide='NotebookPenIcon'
        tabler='IconNotebook'
        hugeicons='Notebook02Icon'
        phosphor='NotebookIcon'
        remixicon='RiBookletLine'
      />
    ),
    tutor: 'Steven Harris',
    tutorImage: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-75.png',
    tutorFallback: 'SH',
    time: '16h 20m',
    stats: { users: 40, textMaterial: 35, videos: 10 },
    totalModules: 40,
    completedModules: 40,
    rating: 4.3,
    reviewCount: 219
  },
  {
    id: '25',
    course: 'Social Media Strategy',
    courseIcon: <FacebookIcon />,
    tutor: 'Michelle Turner',
    tutorImage: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-81.png',
    tutorFallback: 'MT',
    time: '14h 55m',
    stats: { users: 45, textMaterial: 22, videos: 18 },
    totalModules: 40,
    completedModules: 0,
    rating: 4.0,
    reviewCount: 97
  }
]

const DataTablePreview = () => {
  return (
    <div className='py-6 2xl:py-24'>
      <div className='mx-auto max-w-7xl max-xl:mx-6'>
        <Card className='mx-auto w-full py-0'>
          <CourseDatatable data={courseData} />
        </Card>
      </div>
    </div>
  )
}

export default DataTablePreview
