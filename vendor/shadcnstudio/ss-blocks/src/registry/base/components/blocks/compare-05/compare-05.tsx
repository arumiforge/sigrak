'use client'

import { useState } from 'react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Calendar } from '@/components/ui/calendar'
import { Label } from '@/components/ui/label'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'

type Flight = {
  airline: string
  logo: string
  departureTime: string
  departurePeriod: string
  departureLocation: string
  arrivalTime: string
  arrivalPeriod: string
  arrivalLocation: string
  duration: string
  price: string
  isNonStop: boolean
}

type FlightRoute = {
  from: string
  to: string
  date: string
  flights: Flight[]
}

type ComparisonData = {
  header: {
    title: string
    subtitle: string
  }
  searchForm: {
    from: {
      city: string
      airport: string
    }
    to: {
      city: string
      airport: string
    }
    departure: {
      day: string
      monthYear: string
      dayOfWeek: string
    }
    return: {
      day: string
      monthYear: string
      dayOfWeek: string
    }
    travellers: {
      count: number
      class: string
    }
  }
  routes: {
    outbound: FlightRoute
    return: FlightRoute
  }
}

const CompareUILib = ({ data }: { data: ComparisonData }) => {
  // Available cities for selection
  const availableCities = [
    { city: 'London', airport: 'LHR, Heathrow International Airport' },
    { city: 'New York', airport: 'JFK, John F. Kennedy International Airport' },
    { city: 'Paris', airport: 'CDG, Charles de Gaulle Airport' },
    { city: 'Tokyo', airport: 'NRT, Narita International Airport' },
    { city: 'Dubai', airport: 'DXB, Dubai International Airport' },
    { city: 'Singapore', airport: 'SIN, Singapore Changi Airport' },
    { city: 'Los Angeles', airport: 'LAX, Los Angeles International Airport' },
    { city: 'Sydney', airport: 'SYD, Sydney Kingsford Smith Airport' }
  ]

  const [fromLocation, setFromLocation] = useState(data.searchForm.from)
  const [toLocation, setToLocation] = useState(data.searchForm.to)
  const [selectedOutboundFlight, setSelectedOutboundFlight] = useState('0')
  const [selectedReturnFlight, setSelectedReturnFlight] = useState('0')
  const [tripType, setTripType] = useState<'oneway' | 'roundtrip' | 'multicity'>('roundtrip')
  const [departureDate, setDepartureDate] = useState<Date | undefined>(new Date())
  const [returnDate, setReturnDate] = useState<Date | undefined>(new Date())
  const [isDepartureCalendarOpen, setIsDepartureCalendarOpen] = useState(false)
  const [isReturnCalendarOpen, setIsReturnCalendarOpen] = useState(false)
  const [travellerCount, setTravellerCount] = useState(1)
  const [travellerClass, setTravellerClass] = useState('Economy/Premium Economy')
  const [isTravellerPopoverOpen, setIsTravellerPopoverOpen] = useState(false)

  const handleSwap = () => {
    const tempFrom = fromLocation

    setFromLocation(toLocation)
    setToLocation(tempFrom)
  }

  const handleFromCityChange = (city: string | null) => {
    if (!city) return
    const selectedCity = availableCities.find(c => c.city === city)

    if (selectedCity) setFromLocation(selectedCity)
  }

  const handleToCityChange = (city: string | null) => {
    if (!city) return
    const selectedCity = availableCities.find(c => c.city === city)

    if (selectedCity) setToLocation(selectedCity)
  }

  const flightTypeItems = [
    { label: 'Flight', value: 'flight' },
    { label: 'Hotel', value: 'hotel' },
    { label: 'Car', value: 'car' }
  ]

  const fromCityItems = availableCities
    .filter(location => location.city !== toLocation.city)
    .map(location => ({ label: location.city, value: location.city }))

  const toCityItems = availableCities
    .filter(location => location.city !== fromLocation.city)
    .map(location => ({ label: location.city, value: location.city }))

  return (
    <div className='bg-background px-4 py-8 sm:px-6 sm:py-16 lg:px-8 lg:py-24'>
      <div className='mx-auto max-w-7xl space-y-16 rounded-[18px] border p-6 sm:p-8 md:p-16 lg:space-y-24'>
        {/* Header */}
        <div className='flex flex-col items-center gap-4 text-center'>
          <h1 className='text-3xl font-semibold sm:text-4xl'>{data.header.title}</h1>
          <p className='text-muted-foreground max-w-4xl text-base md:text-xl'>{data.header.subtitle}</p>
        </div>

        {/* Search Form */}
        <div>
          {/* Trip Type Selection */}
          <div className='mb-6 flex flex-wrap items-center justify-between gap-4'>
            <RadioGroup
              value={tripType}
              onValueChange={value => setTripType(value as typeof tripType)}
              className='flex w-fit flex-wrap gap-4.75'
            >
              <div className='flex items-center space-x-3'>
                <RadioGroupItem
                  value='oneway'
                  id='oneway'
                  className='size-5 [&_[data-slot=radio-group-indicator]>span]:size-2.5'
                />
                <Label htmlFor='oneway' className='text-foreground cursor-pointer leading-5 font-medium'>
                  One Way
                </Label>
              </div>
              <div className='flex items-center space-x-3'>
                <RadioGroupItem
                  value='roundtrip'
                  id='roundtrip'
                  className='size-5 [&_[data-slot=radio-group-indicator]>span]:size-2.5'
                />
                <Label htmlFor='roundtrip' className='text-foreground cursor-pointer leading-5 font-medium'>
                  Round Trip
                </Label>
              </div>
            </RadioGroup>
            <Select defaultValue='flight' items={flightTypeItems}>
              <SelectTrigger className='w-full text-xs sm:max-w-57.5'>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  <SelectItem value='flight'>Flight</SelectItem>
                  <SelectItem value='hotel'>Hotel</SelectItem>
                  <SelectItem value='car'>Car</SelectItem>
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>

          {/* Flight Details Form */}
          <div className='relative grid max-xl:rounded-lg max-xl:border xl:grid-cols-2'>
            <div className='relative grid grid-cols-1 max-xl:border-b md:grid-cols-5'>
              {/* From */}
              <div className='group relative col-span-2 p-6 pb-12 max-md:border-b md:border-r xl:rounded-l-lg xl:border'>
                <Label className='text-foreground text-base font-normal'>From</Label>
                <div className='mt-3'>
                  <Select value={fromLocation.city} onValueChange={handleFromCityChange} items={fromCityItems}>
                    <SelectTrigger className='dark:bg-background dark:hover:bg-background h-auto! border-0 bg-transparent p-0 shadow-none [&>*:last-child]:hidden'>
                      <SelectValue>
                        {(value: string) => <div className='text-3xl font-semibold'>{value}</div>}
                      </SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        {availableCities
                          .filter(location => location.city !== toLocation.city)
                          .map(location => (
                            <SelectItem key={location.city} value={location.city}>
                              <div className='flex flex-col'>
                                <span className='font-semibold'>{location.city}</span>
                                <span className='text-muted-foreground text-sm'>{location.airport}</span>
                              </div>
                            </SelectItem>
                          ))}
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                  <div className='text-muted-foreground mt-1 text-base'>{fromLocation.airport}</div>
                </div>
                {/* Swap Button */}
                <div className='absolute flex -translate-x-1/2 -translate-y-1/2 transform items-end justify-center max-md:-bottom-[18%] max-md:left-1/2 max-sm:-bottom-[17%] md:top-1/2 md:-right-[13%] lg:-right-[10%] xl:-right-[14%]'>
                  <Button
                    variant='outline'
                    size='icon'
                    className='dark:bg-background dark:hover:bg-background bg-background size-8 rounded-full shadow-md max-md:rotate-90'
                    onClick={handleSwap}
                  >
                    <IconPlaceholder
                      lucide='ArrowLeftRightIcon'
                      tabler='IconArrowsLeftRight'
                      hugeicons='ArrowLeftRightIcon'
                      phosphor='ArrowsLeftRight'
                      remixicon='RiArrowLeftRightLine'
                      className='size-4'
                    />
                  </Button>
                </div>
              </div>
              {/* To */}
              <div className='group relative col-span-3 border-x-0 p-6 pb-12 xl:border xl:border-x-0'>
                <Label className='text-foreground text-base font-normal'>To</Label>
                <div className='mt-3'>
                  <Select value={toLocation.city} onValueChange={handleToCityChange} items={toCityItems}>
                    <SelectTrigger className='dark:bg-background dark:hover:bg-background h-auto! border-0 bg-transparent p-0 shadow-none [&>*:last-child]:hidden'>
                      <SelectValue>
                        {(value: string) => <div className='text-3xl font-semibold'>{value}</div>}
                      </SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        {availableCities
                          .filter(location => location.city !== fromLocation.city)
                          .map(location => (
                            <SelectItem key={location.city} value={location.city}>
                              <div className='flex flex-col'>
                                <span className='font-semibold'>{location.city}</span>
                                <span className='text-muted-foreground text-sm'>{location.airport}</span>
                              </div>
                            </SelectItem>
                          ))}
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                  <div className='text-muted-foreground mt-1 text-base'>{toLocation.airport}</div>
                </div>
              </div>
            </div>

            <div className={`grid max-md:grid-cols-1 ${tripType === 'oneway' ? 'grid-cols-2' : 'grid-cols-3'}`}>
              {/* Departure */}
              <div className='group relative border-b p-6 pb-12 md:border-r xl:border xl:border-r-0'>
                <Popover open={isDepartureCalendarOpen} onOpenChange={setIsDepartureCalendarOpen}>
                  <PopoverTrigger
                    render={<Label className='text-foreground mb-3 cursor-pointer gap-[0.5px] text-base font-medium' />}
                    nativeButton={false}
                  >
                    Departure{' '}
                    <IconPlaceholder
                      lucide='ChevronDownIcon'
                      tabler='IconChevronDown'
                      hugeicons='ArrowDown01Icon'
                      phosphor='CaretDownIcon'
                      remixicon='RiArrowDownSLine'
                      className='inline size-5'
                    />
                  </PopoverTrigger>
                  <PopoverContent className='w-auto p-0' align='start'>
                    <Calendar
                      mode='single'
                      selected={departureDate}
                      onSelect={date => {
                        setDepartureDate(date)
                        setIsDepartureCalendarOpen(false)
                      }}
                    />
                  </PopoverContent>
                </Popover>
                <div className='mt-1.5 space-y-1'>
                  <div className='flex items-end gap-1 text-lg font-medium'>
                    <span className='text-3xl font-semibold'>{data.searchForm.departure.day}</span>
                    {data.searchForm.departure.monthYear}
                  </div>
                  <div className='text-muted-foreground text-base'>{data.searchForm.departure.dayOfWeek}</div>
                </div>
              </div>
              {/* Return */}
              {tripType === 'roundtrip' && (
                <div className='group relative border-b p-6 pb-12 md:border-r xl:border xl:border-r-0'>
                  <Popover open={isReturnCalendarOpen} onOpenChange={setIsReturnCalendarOpen}>
                    <PopoverTrigger
                      render={
                        <Label className='text-foreground mb-3 cursor-pointer gap-[0.5px] text-base font-medium' />
                      }
                      nativeButton={false}
                    >
                      Return{' '}
                      <IconPlaceholder
                        lucide='ChevronDownIcon'
                        tabler='IconChevronDown'
                        hugeicons='ArrowDown01Icon'
                        phosphor='CaretDownIcon'
                        remixicon='RiArrowDownSLine'
                        className='inline size-5'
                      />
                    </PopoverTrigger>
                    <PopoverContent className='w-auto p-0' align='start'>
                      <Calendar
                        mode='single'
                        selected={returnDate}
                        onSelect={date => {
                          setReturnDate(date)
                          setIsReturnCalendarOpen(false)
                        }}
                      />
                    </PopoverContent>
                  </Popover>
                  <div className='mt-1.5 space-y-1'>
                    <div className='flex items-end gap-1 text-lg font-medium'>
                      <span className='text-3xl font-semibold'>{data.searchForm.return.day}</span>
                      {data.searchForm.return.monthYear}
                    </div>
                    <div className='text-muted-foreground text-base'>{data.searchForm.return.dayOfWeek}</div>
                  </div>
                </div>
              )}
              {/* Traveller & Class */}
              <div className='group relative p-6 pb-12 xl:rounded-r-lg xl:border'>
                <Popover open={isTravellerPopoverOpen} onOpenChange={setIsTravellerPopoverOpen}>
                  <PopoverTrigger
                    render={<Label className='text-foreground mb-3 cursor-pointer gap-[0.5px] text-base font-medium' />}
                    nativeButton={false}
                  >
                    Seats{' '}
                    <IconPlaceholder
                      lucide='ChevronDownIcon'
                      tabler='IconChevronDown'
                      hugeicons='ArrowDown01Icon'
                      phosphor='CaretDownIcon'
                      remixicon='RiArrowDownSLine'
                      className='inline size-5'
                    />
                  </PopoverTrigger>
                  <PopoverContent className='w-50 p-4 md:w-55 lg:w-70 xl:w-70' align='end'>
                    <div className='space-y-4'>
                      {/* Traveller Count */}
                      <div className='space-y-2'>
                        <Label className='text-sm font-medium'>Number of Travellers</Label>
                        <div className='flex items-center justify-between'>
                          <Button
                            variant='outline'
                            size='icon'
                            className='size-8'
                            onClick={() => setTravellerCount(Math.max(1, travellerCount - 1))}
                          >
                            <IconPlaceholder
                              lucide='MinusIcon'
                              tabler='IconMinus'
                              hugeicons='MinusSignIcon'
                              phosphor='MinusIcon'
                              remixicon='RiSubtractLine'
                              className='size-4'
                            />
                          </Button>
                          <span className='text-lg font-semibold'>{travellerCount}</span>
                          <Button
                            variant='outline'
                            size='icon'
                            className='size-8'
                            onClick={() => setTravellerCount(Math.min(9, travellerCount + 1))}
                          >
                            <IconPlaceholder
                              lucide='PlusIcon'
                              tabler='IconPlus'
                              hugeicons='PlusSignIcon'
                              phosphor='PlusIcon'
                              remixicon='RiAddLine'
                              className='size-4'
                            />
                          </Button>
                        </div>
                      </div>
                      {/* Class Selection */}
                      <div className='space-y-2'>
                        <Label className='text-sm font-medium'>Class</Label>
                        <RadioGroup value={travellerClass} onValueChange={setTravellerClass} className='gap-2'>
                          <div className='flex items-center space-x-2'>
                            <RadioGroupItem value='Economy' id='economy' />
                            <Label htmlFor='economy' className='cursor-pointer font-normal'>
                              Economy
                            </Label>
                          </div>
                          <div className='flex items-center space-x-2'>
                            <RadioGroupItem value='Premium Economy' id='premium' />
                            <Label htmlFor='premium' className='cursor-pointer font-normal'>
                              Premium Economy
                            </Label>
                          </div>
                          <div className='flex items-center space-x-2'>
                            <RadioGroupItem value='Business' id='business' />
                            <Label htmlFor='business' className='cursor-pointer font-normal'>
                              Business
                            </Label>
                          </div>
                          <div className='flex items-center space-x-2'>
                            <RadioGroupItem value='First Class' id='first' />
                            <Label htmlFor='first' className='cursor-pointer font-normal'>
                              First Class
                            </Label>
                          </div>
                        </RadioGroup>
                      </div>
                      <Button className='w-full' onClick={() => setIsTravellerPopoverOpen(false)}>
                        Done
                      </Button>
                    </div>
                  </PopoverContent>
                </Popover>
                <div className='mt-1.5 space-y-1'>
                  <div className='flex items-end gap-1 text-lg font-medium'>
                    <span className='text-3xl font-semibold'>{travellerCount}</span>
                    <span>Traveller{travellerCount > 1 ? 's' : ''}</span>
                  </div>
                  <div className='text-muted-foreground text-base'>{travellerClass}</div>
                </div>
              </div>
            </div>
            {/* Search Button */}
            <div className='flex justify-center'>
              <Button
                size='lg'
                className='absolute left-1/2 z-10 -translate-1/2 active:not-aria-[haspopup]:-translate-y-[calc(50%-1px)]'
              >
                Search Your Flight
              </Button>
            </div>
          </div>
        </div>

        {/* Flight Results */}
        <div className={`grid ${tripType === 'oneway' ? 'grid-cols-1' : 'grid-cols-2'} gap-5 max-lg:grid-cols-1`}>
          {/* Outbound Flights */}
          <div>
            <div className='mb-4 flex items-center gap-2 max-sm:flex-wrap'>
              <h2 className='flex items-center gap-2 text-xl font-semibold'>
                {fromLocation.city}{' '}
                <IconPlaceholder
                  lucide='ArrowRightIcon'
                  tabler='IconArrowRight'
                  hugeicons='ArrowRight02Icon'
                  phosphor='ArrowRightIcon'
                  remixicon='RiArrowRightLine'
                  className='size-5'
                />{' '}
                {toLocation.city}
              </h2>
              <span className='text-muted-foreground text-base text-nowrap'>{data.routes.outbound.date}</span>
            </div>

            {/* Column Headers */}
            <div className='bg-muted mb-6 grid grid-cols-2 gap-4 rounded-sm px-5 py-2.5 text-start text-lg font-normal max-sm:hidden sm:grid-cols-4 sm:text-center'>
              <div className='flex items-center gap-1 font-semibold'>
                Departure{' '}
                <IconPlaceholder
                  lucide='ArrowUpIcon'
                  tabler='IconArrowUp'
                  hugeicons='ArrowUp02Icon'
                  phosphor='ArrowUpIcon'
                  remixicon='RiArrowUpLine'
                  className='size-5'
                />
              </div>
              <div>Duration</div>
              <div>Arrival</div>
              <div>Price</div>
            </div>

            {/* Flight Cards */}
            <RadioGroup value={selectedOutboundFlight} onValueChange={setSelectedOutboundFlight} className='gap-5'>
              {data.routes.outbound.flights.map((flight, index) => (
                <Card key={index}>
                  <CardContent className='flex items-center justify-between gap-6'>
                    <Label htmlFor={`outbound-${index}`} className='flex-1 cursor-pointer flex-col gap-6'>
                      <div className='flex w-full items-center justify-between'>
                        <img
                          src={flight.logo}
                          alt={flight.airline}
                          className='h-8.5 w-auto rounded-sm border object-contain'
                        />
                        <RadioGroupItem
                          value={String(index)}
                          id={`outbound-${index}`}
                          className='size-5 [&_[data-slot=radio-group-indicator]>span]:size-2.5'
                        />
                      </div>

                      <div
                        className={`grid w-full gap-4 sm:gap-6 ${
                          tripType === 'oneway'
                            ? 'grid-cols-2 md:grid-cols-4'
                            : 'grid-cols-2 md:grid-cols-4 lg:grid-cols-2 xl:grid-cols-4'
                        }`}
                      >
                        <div className='text-card-foreground space-y-1 md:max-lg:text-start xl:text-start'>
                          <div className='text-xl font-semibold'>
                            {flight.departureTime} <span className='text-sm font-normal'>{flight.departurePeriod}</span>
                          </div>
                          <div className='text-muted-foreground text-base font-normal'>{flight.departureLocation}</div>
                        </div>
                        <div className='text-card-foreground space-y-1'>
                          <div className='text-xl font-semibold'>
                            {flight.arrivalTime} <span className='text-sm font-normal'>{flight.arrivalPeriod}</span>
                          </div>
                          <div className='text-muted-foreground text-base font-normal'>{flight.arrivalLocation}</div>
                        </div>
                        <div className='space-y-1'>
                          <div className='text-card-foreground text-xl font-semibold'>{flight.duration}</div>
                          <div className='text-muted-foreground text-base font-normal'>
                            {flight.isNonStop ? 'Non stop' : 'With stops'}
                          </div>
                        </div>
                        <div className='space-y-1'>
                          <div className='text-card-foreground text-xl font-semibold'>{flight.price}</div>
                          <div className='text-muted-foreground text-base font-normal'>Per adult</div>
                        </div>
                      </div>
                    </Label>
                  </CardContent>
                </Card>
              ))}
            </RadioGroup>
          </div>
          {tripType === 'roundtrip' && (
            <div>
              <div className='mb-4 flex items-center gap-2 max-sm:flex-wrap'>
                <h2 className='flex items-center gap-2 text-xl font-semibold'>
                  {toLocation.city}{' '}
                  <IconPlaceholder
                    lucide='ArrowRightIcon'
                    tabler='IconArrowRight'
                    hugeicons='ArrowRight02Icon'
                    phosphor='ArrowRightIcon'
                    remixicon='RiArrowRightLine'
                    className='size-5'
                  />{' '}
                  {fromLocation.city}
                </h2>
                <span className='text-muted-foreground text-base text-nowrap'>{data.routes.return.date}</span>
              </div>

              {/* Column Headers */}
              <div className='bg-muted mb-6 grid grid-cols-2 gap-4 rounded-sm px-5 py-2.5 text-start text-lg font-normal max-sm:hidden sm:grid-cols-4 sm:text-center'>
                <div className='flex items-center gap-1 font-semibold'>
                  Departure{' '}
                  <IconPlaceholder
                    lucide='ArrowUpIcon'
                    tabler='IconArrowUp'
                    hugeicons='ArrowUp02Icon'
                    phosphor='ArrowUpIcon'
                    remixicon='RiArrowUpLine'
                    className='size-5'
                  />
                </div>
                <div>Duration</div>
                <div>Arrival</div>
                <div>Price</div>
              </div>

              {/* Flight Cards */}
              <RadioGroup value={selectedReturnFlight} onValueChange={setSelectedReturnFlight} className='gap-5'>
                {data.routes.return.flights.map((flight, index) => (
                  <Card key={index}>
                    <CardContent className='flex items-center justify-between gap-6'>
                      <Label htmlFor={`return-${index}`} className='flex-1 cursor-pointer flex-col gap-6'>
                        <div className='flex w-full items-center justify-between'>
                          <img
                            src={flight.logo}
                            alt={flight.airline}
                            className='h-8.5 w-auto rounded-sm border object-contain'
                          />
                          <RadioGroupItem
                            value={String(index)}
                            id={`return-${index}`}
                            className='size-5 [&_[data-slot=radio-group-indicator]>span]:size-2.5'
                          />
                        </div>

                        <div className='grid w-full grid-cols-2 gap-4 sm:gap-6 md:grid-cols-4 lg:grid-cols-2 xl:grid-cols-4'>
                          <div className='text-card-foreground space-y-1 md:max-lg:text-start xl:text-start'>
                            <div className='text-xl font-semibold'>
                              {flight.departureTime}{' '}
                              <span className='text-sm font-normal'>{flight.departurePeriod}</span>
                            </div>
                            <div className='text-muted-foreground text-base font-normal'>
                              {flight.departureLocation}
                            </div>
                          </div>
                          <div className='text-card-foreground space-y-1'>
                            <div className='text-xl font-semibold'>
                              {flight.arrivalTime} <span className='text-sm font-normal'>{flight.arrivalPeriod}</span>
                            </div>
                            <div className='text-muted-foreground text-base font-normal'>{flight.arrivalLocation}</div>
                          </div>
                          <div className='space-y-1'>
                            <div className='text-card-foreground text-xl font-semibold'>{flight.duration}</div>
                            <div className='text-muted-foreground text-base font-normal'>
                              {flight.isNonStop ? 'Non stop' : 'With stops'}
                            </div>
                          </div>
                          <div className='space-y-1'>
                            <div className='text-card-foreground text-xl font-semibold'>{flight.price}</div>
                            <div className='text-muted-foreground text-base font-normal'>Per adult</div>
                          </div>
                        </div>
                      </Label>
                    </CardContent>
                  </Card>
                ))}
              </RadioGroup>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default CompareUILib
