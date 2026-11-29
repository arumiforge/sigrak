import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'

type App = {
  name: string
  description: string
  image: string
}

const IntegrationCard = ({ app }: { app: App }) => {
  return (
    <Card className='w-80 gap-2 ring-0'>
      <CardContent className='flex items-center gap-2.5'>
        <div className='flex size-17 shrink-0 items-center justify-center rounded-lg border'>
          <img src={app.image} alt={app.name} className='size-9' />
        </div>
        <div className='bg-muted rounded-lg p-2.5'>
          <p className='text-base text-wrap'>{app.description}</p>
        </div>
      </CardContent>
      <CardContent className='flex items-center gap-4'>
        <Badge className='bg-primary/10 text-primary focus-visible:ring-primary/20 dark:focus-visible:ring-primary/40 [a]:hover:bg-primary/5 h-6 px-3 py-1'>
          {app.name}
        </Badge>
        <div className='w-full'>
          <Button variant='outline' className='w-full rounded-full'>
            Connect
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}

export default IntegrationCard
