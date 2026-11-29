import { Card } from '@/components/ui/card'

import EmployeesDatatable, {
  type Employee
} from '@/components/shadcn-studio/blocks/datatable-export-03/datatable-export-03'

const employeesData: Employee[] = [
  {
    id: 'emp-01',
    name: 'Aarav Mehta',
    email: 'aarav.mehta@company.com',
    phone: '+91 9645290415',
    department: 'HR',
    role: 'HR Manager',
    joinDate: new Date('2021-03-20'),
    salary: 1600000
  },
  {
    id: 'emp-02',
    name: 'Priya Nair',
    email: 'priya.nair@company.com',
    phone: '+91 9610846881',
    department: 'Finance',
    role: 'Accountant',
    joinDate: new Date('2024-05-14'),
    salary: 1760000
  },
  {
    id: 'emp-03',
    name: 'Rohan Kapoor',
    email: 'rohan.kapoor@company.com',
    phone: '+91 9579525745',
    department: 'Operations',
    role: 'Operations Manager',
    joinDate: new Date('2024-05-08'),
    salary: 690000
  },
  {
    id: 'emp-04',
    name: 'Isha Verma',
    email: 'isha.verma@company.com',
    phone: '+91 9969349199',
    department: 'Marketing',
    role: 'Content Strategist',
    joinDate: new Date('2025-06-03'),
    salary: 1820000
  },
  {
    id: 'emp-05',
    name: 'Karan Malhotra',
    email: 'karan.malhotra@company.com',
    phone: '+91 9525373532',
    department: 'Operations',
    role: 'Operations Manager',
    joinDate: new Date('2025-12-20'),
    salary: 1970000
  },
  {
    id: 'emp-06',
    name: 'Divya Iyer',
    email: 'divya.iyer@company.com',
    phone: '+91 9116106913',
    department: 'HR',
    role: 'HR Manager',
    joinDate: new Date('2024-09-02'),
    salary: 2040000
  },
  {
    id: 'emp-07',
    name: 'Arjun Rao',
    email: 'arjun.rao@company.com',
    phone: '+91 9304234562',
    department: 'Finance',
    role: 'Accountant',
    joinDate: new Date('2025-10-09'),
    salary: 540000
  },
  {
    id: 'emp-08',
    name: 'Neha Joshi',
    email: 'neha.joshi@company.com',
    phone: '+91 9573016686',
    department: 'Sales',
    role: 'Sales Executive',
    joinDate: new Date('2021-03-27'),
    salary: 1280000
  },
  {
    id: 'emp-09',
    name: 'Siddharth Shah',
    email: 'siddharth.shah@company.com',
    phone: '+91 9415842845',
    department: 'Finance',
    role: 'Accountant',
    joinDate: new Date('2023-10-26'),
    salary: 2080000
  },
  {
    id: 'emp-10',
    name: 'Ananya Pillai',
    email: 'ananya.pillai@company.com',
    phone: '+91 9803087908',
    department: 'HR',
    role: 'HR Executive',
    joinDate: new Date('2025-06-26'),
    salary: 1620000
  },
  {
    id: 'emp-11',
    name: 'Vivaan Kulkarni',
    email: 'vivaan.kulkarni@company.com',
    phone: '+91 9438526335',
    department: 'Marketing',
    role: 'Marketing Manager',
    joinDate: new Date('2025-07-04'),
    salary: 1100000
  },
  {
    id: 'emp-12',
    name: 'Sanya Gupta',
    email: 'sanya.gupta@company.com',
    phone: '+91 9704669395',
    department: 'Sales',
    role: 'Sales Lead',
    joinDate: new Date('2026-02-08'),
    salary: 620000
  },
  {
    id: 'emp-13',
    name: 'Dev Patel',
    email: 'dev.patel@company.com',
    phone: '+91 9515015750',
    department: 'Engineering',
    role: 'DevOps Engineer',
    joinDate: new Date('2025-03-25'),
    salary: 1190000
  },
  {
    id: 'emp-14',
    name: 'Meera Krishnan',
    email: 'meera.krishnan@company.com',
    phone: '+91 9325182357',
    department: 'Engineering',
    role: 'Frontend Engineer',
    joinDate: new Date('2026-06-07'),
    salary: 990000
  },
  {
    id: 'emp-15',
    name: 'Aditya Bhatt',
    email: 'aditya.bhatt@company.com',
    phone: '+91 9550747587',
    department: 'Engineering',
    role: 'DevOps Engineer',
    joinDate: new Date('2022-03-25'),
    salary: 1460000
  },
  {
    id: 'emp-16',
    name: 'Riya Chawla',
    email: 'riya.chawla@company.com',
    phone: '+91 9389669334',
    department: 'Engineering',
    role: 'Engineering Manager',
    joinDate: new Date('2024-03-18'),
    salary: 2170000
  },
  {
    id: 'emp-17',
    name: 'Kabir Menon',
    email: 'kabir.menon@company.com',
    phone: '+91 9116266656',
    department: 'Marketing',
    role: 'Marketing Specialist',
    joinDate: new Date('2022-12-13'),
    salary: 1300000
  },
  {
    id: 'emp-18',
    name: 'Tara Reddy',
    email: 'tara.reddy@company.com',
    phone: '+91 9859152683',
    department: 'HR',
    role: 'HR Executive',
    joinDate: new Date('2024-12-05'),
    salary: 1080000
  },
  {
    id: 'emp-19',
    name: 'Yash Agarwal',
    email: 'yash.agarwal@company.com',
    phone: '+91 9955795335',
    department: 'Engineering',
    role: 'Frontend Engineer',
    joinDate: new Date('2025-10-07'),
    salary: 1640000
  },
  {
    id: 'emp-20',
    name: 'Simran Kaur',
    email: 'simran.kaur@company.com',
    phone: '+91 9646390105',
    department: 'HR',
    role: 'HR Executive',
    joinDate: new Date('2024-04-29'),
    salary: 1590000
  },
  {
    id: 'emp-21',
    name: 'Nikhil Sharma',
    email: 'nikhil.sharma@company.com',
    phone: '+91 9512050349',
    department: 'Sales',
    role: 'Account Manager',
    joinDate: new Date('2021-09-26'),
    salary: 2090000
  },
  {
    id: 'emp-22',
    name: 'Pooja Desai',
    email: 'pooja.desai@company.com',
    phone: '+91 9100505635',
    department: 'Engineering',
    role: 'DevOps Engineer',
    joinDate: new Date('2021-09-20'),
    salary: 990000
  },
  {
    id: 'emp-23',
    name: 'Rahul Bose',
    email: 'rahul.bose@company.com',
    phone: '+91 9301119745',
    department: 'Marketing',
    role: 'SEO Analyst',
    joinDate: new Date('2026-03-21'),
    salary: 980000
  },
  {
    id: 'emp-24',
    name: 'Anjali Singh',
    email: 'anjali.singh@company.com',
    phone: '+91 9257151355',
    department: 'HR',
    role: 'HR Manager',
    joinDate: new Date('2025-04-25'),
    salary: 550000
  },
  {
    id: 'emp-25',
    name: 'Manish Trivedi',
    email: 'manish.trivedi@company.com',
    phone: '+91 9929669238',
    department: 'Sales',
    role: 'Development Manager',
    joinDate: new Date('2023-07-18'),
    salary: 470000
  }
]

const DataTablePreview = () => {
  return (
    <div className='py-8 sm:py-16 lg:py-24'>
      <div className='mx-auto max-w-7xl px-4 sm:px-6 lg:px-8'>
        <Card className='mx-auto w-full py-0'>
          <EmployeesDatatable data={employeesData} />
        </Card>
      </div>
    </div>
  )
}

export default DataTablePreview
