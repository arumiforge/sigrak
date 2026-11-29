import { Card, CardContent, CardHeader, CardTitle } from '@/registry/radix/ui/card'

const CardSoftDemo = () => {
  return (
    <Card className='bg-primary/20 max-w-md gap-2'>
      <CardHeader>
        <CardTitle>Design Throwdown</CardTitle>
      </CardHeader>
      <CardContent>
        Where passion, pressure, and pixels collide - push your creativity to the edge and show what you are made of.
      </CardContent>
    </Card>
  )
}

export default CardSoftDemo
