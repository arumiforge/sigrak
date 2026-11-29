'use client'

// React Imports
import { useMemo, useState } from 'react'

// Third-party Imports
import { motion } from 'motion/react'

// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Combobox,
  ComboboxChip,
  ComboboxChips,
  ComboboxChipsInput,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxItem,
  ComboboxList,
  ComboboxValue,
  useComboboxAnchor
} from '@/components/ui/combobox'
import { Label } from '@/components/ui/label'
import { Pagination, PaginationContent, PaginationEllipsis, PaginationItem } from '@/components/ui/pagination'
import { Separator } from '@/components/ui/separator'
import { Sheet, SheetContent, SheetDescription, SheetTitle } from '@/components/ui/sheet'
import { Slider } from '@/components/ui/slider'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'

// Hook Imports
import { usePagination } from '@/hooks/use-pagination'

// Util Imports
import { cn } from '@/lib/utils'

export type CategoryFilterProduct = {
  id: string
  name: string
  category: string
  price: number
  rating: number
  isPremium?: boolean
  deliveryDays: number
  location: string
  meta: string
  image: string
  imageAlt: string
}

type DeliveryRangeOption = { id: string; label: string; min: number; max: number | null }

export const DELIVERY_RANGES: DeliveryRangeOption[] = [
  { id: '1-2', label: '1 - 2 Days', min: 1, max: 2 },
  { id: '3-4', label: '3 - 4 Days', min: 3, max: 4 },
  { id: '5-7', label: '5 - 7 Days', min: 5, max: 7 },
  { id: '7-plus', label: '7+ Days', min: 7, max: null }
]

export const RATING_MIN = 1
export const RATING_MAX = 5

type ProductTypeFilter = 'all' | 'premium'

const PAGE_SIZE = 9

const ProductCard = ({ product }: { product: CategoryFilterProduct }) => {
  const [liked, setLiked] = useState(false)

  return (
    <Card className='group h-full gap-4 overflow-hidden pt-0'>
      <CardContent className='relative px-0'>
        <img
          src={`${product.image}?width=400&format=auto`}
          alt={product.imageAlt}
          loading='lazy'
          className='h-48 w-full object-cover'
        />
        <Button
          variant='outline'
          size='icon'
          className='absolute top-3 right-3 rounded-full'
          onClick={() => setLiked(prev => !prev)}
        >
          <IconPlaceholder
            lucide='HeartIcon'
            tabler='IconHeart'
            hugeicons='FavouriteIcon'
            phosphor='HeartIcon'
            remixicon='RiHeartLine'
            className={cn('size-4', liked && 'fill-destructive stroke-destructive')}
          />
          <span className='sr-only'>
            {liked ? `Remove ${product.name} from favourites` : `Add ${product.name} to favourites`}
          </span>
        </Button>
        {product.isPremium && (
          <Badge className='absolute top-3 left-3 gap-1 bg-amber-500 text-white'>
            <IconPlaceholder
              lucide='SparklesIcon'
              tabler='IconSparkles'
              hugeicons='SparklesIcon'
              phosphor='SparkleIcon'
              remixicon='RiSparkling2Line'
              className='size-3'
            />
            Premium
          </Badge>
        )}
      </CardContent>
      <CardContent className='flex flex-1 flex-col gap-3'>
        <div className='flex items-center justify-between gap-2'>
          <Badge variant='secondary' className='w-fit'>
            {product.category}
          </Badge>
          <div className='flex items-center gap-1 text-sm'>
            <IconPlaceholder
              lucide='StarIcon'
              tabler='IconStar'
              hugeicons='StarIcon'
              phosphor='StarIcon'
              remixicon='RiStarLine'
              className='size-3.5 fill-amber-400 text-amber-400'
            />
            <span>{product.rating}</span>
          </div>
        </div>
        <div>
          <h3 className='text-lg font-semibold'>{product.name}</h3>
          <div className='text-muted-foreground flex items-center gap-1.5 text-sm'>
            <IconPlaceholder
              lucide='MapPinIcon'
              tabler='IconMapPin'
              hugeicons='Location01Icon'
              phosphor='MapPinIcon'
              remixicon='RiMapPinLine'
              className='size-3.5'
            />
            <span>{product.location}</span>
          </div>
        </div>
        <div className='flex items-center justify-between text-sm'>
          <span className='text-muted-foreground flex items-center gap-1.5'>
            <IconPlaceholder
              lucide='PackageIcon'
              tabler='IconPackage'
              hugeicons='PackageIcon'
              phosphor='PackageIcon'
              remixicon='RiBox3Line'
              className='size-3.5'
            />
            {product.meta}
          </span>
          <span className='font-medium'>{product.deliveryDays} day trip</span>
        </div>
        <div className='mt-auto flex items-center justify-between gap-2'>
          <span className='text-lg font-semibold'>${product.price.toFixed(2)}</span>
          <Button size='sm' className='group/button'>
            View Details
            <IconPlaceholder
              lucide='ArrowRightIcon'
              tabler='IconArrowRight'
              hugeicons='ArrowRight02Icon'
              phosphor='ArrowRightIcon'
              remixicon='RiArrowRightLine'
              className='transition-transform duration-200 group-hover/button:translate-x-0.5'
            />
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}

type FilterPanelProps = {
  locations: string[]
  selectedLocations: string[]
  onLocationsChange: (locations: string[]) => void
  productType: ProductTypeFilter
  onProductTypeChange: (productType: ProductTypeFilter) => void
  ratingRange: [number, number]
  onRatingRangeChange: (range: [number, number]) => void
  priceBounds: { min: number; max: number }
  priceRange: [number, number]
  onPriceRangeChange: (range: [number, number]) => void
  deliveryRangeId: string | null
  onDeliveryRangeChange: (id: string | null) => void
  categories: string[]
  selectedCategories: string[]
  onCategoryToggle: (category: string) => void
  onReset: () => void
}

const FilterPanel = ({
  locations,
  selectedLocations,
  onLocationsChange,
  productType,
  onProductTypeChange,
  ratingRange,
  onRatingRangeChange,
  priceBounds,
  priceRange,
  onPriceRangeChange,
  deliveryRangeId,
  onDeliveryRangeChange,
  categories,
  selectedCategories,
  onCategoryToggle,
  onReset
}: FilterPanelProps) => {
  const locationAnchorRef = useComboboxAnchor()

  return (
    <>
      <CardContent className='flex items-center justify-between gap-2'>
        <h2 className='text-lg font-semibold'>Filters</h2>
        <Button variant='ghost' size='sm' onClick={onReset}>
          <IconPlaceholder
            lucide='RefreshCcwIcon'
            tabler='IconRefresh'
            hugeicons='Refresh03Icon'
            phosphor='ArrowsCounterClockwiseIcon'
            remixicon='RiResetLeftLine'
          />
          <span className='sr-only'>Reset filters</span>
        </Button>
      </CardContent>
      <Separator />

      <CardContent className='flex w-full flex-col gap-2'>
        <Label htmlFor='location'>Destinations</Label>
        <Combobox
          items={locations}
          multiple
          autoHighlight
          value={selectedLocations}
          onValueChange={value => onLocationsChange(value as string[])}
        >
          <ComboboxChips ref={locationAnchorRef} className='bg-secondary/10 w-full'>
            <ComboboxValue>
              {(values: string[]) => (
                <>
                  {values.map(location => (
                    <ComboboxChip key={location}>{location}</ComboboxChip>
                  ))}
                  <ComboboxChipsInput id='location' placeholder={values.length ? '' : 'Search destinations...'} />
                </>
              )}
            </ComboboxValue>
          </ComboboxChips>
          <ComboboxContent anchor={locationAnchorRef} className='w-(--anchor-width)'>
            <ComboboxEmpty>No destination found.</ComboboxEmpty>
            <ComboboxList>
              {(location: string) => (
                <ComboboxItem key={location} value={location}>
                  {location}
                </ComboboxItem>
              )}
            </ComboboxList>
          </ComboboxContent>
        </Combobox>
      </CardContent>

      <CardContent className='flex flex-col gap-2'>
        <Label>Package Type</Label>
        <Tabs value={productType} onValueChange={value => value && onProductTypeChange(value as ProductTypeFilter)}>
          <TabsList className='w-full'>
            <TabsTrigger value='all'>All</TabsTrigger>
            <TabsTrigger value='premium'>Premium</TabsTrigger>
          </TabsList>
        </Tabs>
      </CardContent>

      <CardContent className='*:not-first:mt-3'>
        <Label>Rating</Label>
        <div className='flex flex-col gap-3'>
          <Slider
            className='grow'
            value={ratingRange}
            onValueChange={value => onRatingRangeChange(value as [number, number])}
            min={RATING_MIN}
            max={RATING_MAX}
            step={1}
            aria-label='Rating range'
          />
          <span className='mt-3 flex w-full items-center justify-between gap-1' aria-hidden='true'>
            {Array.from({ length: RATING_MAX - RATING_MIN + 1 }, (_, index) => RATING_MIN + index).map(value => (
              <span key={value} className='flex items-start gap-1'>
                {value}
                <IconPlaceholder
                  lucide='StarIcon'
                  tabler='IconStar'
                  hugeicons='StarIcon'
                  phosphor='StarIcon'
                  remixicon='RiStarLine'
                  className='mb-1.25 size-4 text-amber-600 dark:text-amber-400'
                />
              </span>
            ))}
          </span>
        </div>
      </CardContent>

      <CardContent className='*:not-first:mt-3'>
        <Label>Price Range</Label>
        <div className='flex flex-col gap-3'>
          <Slider
            className='grow'
            value={priceRange}
            onValueChange={value => onPriceRangeChange(value as [number, number])}
            min={priceBounds.min}
            max={priceBounds.max}
            step={5}
            aria-label='Price range'
          />
          <div className='text-muted-foreground flex items-center justify-between text-sm'>
            <span>USD {priceRange[0]}</span>
            <span>USD {priceRange[1]}</span>
          </div>
        </div>
      </CardContent>

      <CardContent className='flex flex-col gap-3'>
        <Label>Trip Duration</Label>
        <ToggleGroup
          variant='outline'
          className='grid w-full grid-cols-2 gap-2'
          value={deliveryRangeId ? [deliveryRangeId] : []}
          onValueChange={value => onDeliveryRangeChange(value[0] ?? null)}
        >
          {DELIVERY_RANGES.map(range => (
            <ToggleGroupItem
              key={range.id}
              value={range.id}
              className='data-pressed:bg-primary! data-pressed:text-primary-foreground w-full justify-start'
            >
              {range.label}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </CardContent>

      <CardContent className='flex flex-col gap-2'>
        <Label>Category</Label>
        <div className='flex flex-wrap items-center gap-2'>
          {categories.map(category => (
            <Badge
              key={category}
              className='bg-primary/10 [&:has([data-checked])]:bg-primary text-primary [&:has([data-checked])]:text-primary-foreground relative h-6 gap-2 px-3 py-1'
            >
              <Checkbox
                id={`category-${category}`}
                className='sr-only absolute'
                checked={selectedCategories.includes(category)}
                onCheckedChange={() => onCategoryToggle(category)}
              />
              <label
                htmlFor={`category-${category}`}
                className='cursor-pointer text-xs font-medium after:absolute after:inset-0'
              >
                {category}
              </label>
            </Badge>
          ))}
        </div>
      </CardContent>
    </>
  )
}

const CategoryFilter = ({ products }: { products: CategoryFilterProduct[] }) => {
  const categories = useMemo(() => Array.from(new Set(products.map(product => product.category))), [products])
  const locations = useMemo(() => Array.from(new Set(products.map(product => product.location))).sort(), [products])

  const priceBounds = useMemo(() => {
    const prices = products.map(product => product.price)

    return { min: Math.min(...prices), max: Math.max(...prices) }
  }, [products])

  const [selectedLocations, setSelectedLocations] = useState<string[]>([])
  const [productType, setProductType] = useState<ProductTypeFilter>('all')
  const [ratingRange, setRatingRange] = useState<[number, number]>([RATING_MIN, RATING_MAX])
  const [priceRange, setPriceRange] = useState<[number, number]>([priceBounds.min, priceBounds.max])
  const [deliveryRangeId, setDeliveryRangeId] = useState<string | null>(null)
  const [selectedCategories, setSelectedCategories] = useState<string[]>([])
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false)
  const [pageIndex, setPageIndex] = useState(0)

  const handleCategoryToggle = (category: string) => {
    setSelectedCategories(prev =>
      prev.includes(category) ? prev.filter(item => item !== category) : [...prev, category]
    )
  }

  const handleReset = () => {
    setSelectedLocations([])
    setProductType('all')
    setRatingRange([RATING_MIN, RATING_MAX])
    setPriceRange([priceBounds.min, priceBounds.max])
    setDeliveryRangeId(null)
    setSelectedCategories([])
    setPageIndex(0)
  }

  const filteredProducts = useMemo(() => {
    const deliveryRange = DELIVERY_RANGES.find(range => range.id === deliveryRangeId)

    return products.filter(product => {
      const matchesLocation = selectedLocations.length === 0 || selectedLocations.includes(product.location)
      const matchesProductType = productType === 'all' || (productType === 'premium' && product.isPremium === true)
      const matchesRating = product.rating >= ratingRange[0] && product.rating <= ratingRange[1]
      const matchesPrice = product.price >= priceRange[0] && product.price <= priceRange[1]

      const matchesDelivery =
        !deliveryRange ||
        (product.deliveryDays >= deliveryRange.min &&
          (deliveryRange.max === null || product.deliveryDays <= deliveryRange.max))

      const matchesCategory = selectedCategories.length === 0 || selectedCategories.includes(product.category)

      return (
        matchesLocation && matchesProductType && matchesRating && matchesPrice && matchesDelivery && matchesCategory
      )
    })
  }, [products, selectedLocations, productType, ratingRange, priceRange, deliveryRangeId, selectedCategories])

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / PAGE_SIZE))
  const currentPageIndex = Math.min(pageIndex, totalPages - 1)
  const startIndex = currentPageIndex * PAGE_SIZE

  const paginatedProducts = useMemo(
    () => filteredProducts.slice(startIndex, startIndex + PAGE_SIZE),
    [filteredProducts, startIndex]
  )

  const { pages, showLeftEllipsis, showRightEllipsis } = usePagination({
    currentPage: currentPageIndex + 1,
    totalPages,
    paginationItemsToDisplay: 5
  })

  const canPreviousPage = currentPageIndex > 0
  const canNextPage = currentPageIndex < totalPages - 1
  const goToPreviousPage = () => canPreviousPage && setPageIndex(currentPageIndex - 1)
  const goToNextPage = () => canNextPage && setPageIndex(currentPageIndex + 1)

  const filterPanelProps: FilterPanelProps = {
    locations,
    selectedLocations,
    onLocationsChange: value => {
      setSelectedLocations(value)
      setPageIndex(0)
    },
    productType,
    onProductTypeChange: value => {
      setProductType(value)
      setPageIndex(0)
    },
    ratingRange,
    onRatingRangeChange: value => {
      setRatingRange(value)
      setPageIndex(0)
    },
    priceBounds,
    priceRange,
    onPriceRangeChange: value => {
      setPriceRange(value)
      setPageIndex(0)
    },
    deliveryRangeId,
    onDeliveryRangeChange: value => {
      setDeliveryRangeId(value)
      setPageIndex(0)
    },
    categories,
    selectedCategories,
    onCategoryToggle: category => {
      handleCategoryToggle(category)
      setPageIndex(0)
    },
    onReset: handleReset
  }

  return (
    <section className='py-8 sm:py-16 lg:py-24'>
      <div className='mx-auto flex max-w-7xl flex-col gap-6 px-4 sm:px-6 lg:flex-row lg:items-start lg:px-8'>
        <aside className='sticky top-8 hidden w-80 shrink-0 lg:block'>
          <Card className='shadow-none'>
            <FilterPanel {...filterPanelProps} />
          </Card>
        </aside>

        <Sheet open={mobileFiltersOpen} onOpenChange={setMobileFiltersOpen}>
          <SheetContent side='left' className='overflow-y-auto px-3 pt-16 pb-6'>
            <SheetTitle className='sr-only'>Filters</SheetTitle>
            <SheetDescription className='sr-only'>
              Filter products by location, type, rating, price, delivery time, and category.
            </SheetDescription>
            <FilterPanel {...filterPanelProps} />
          </SheetContent>
        </Sheet>

        <div className='flex flex-1 flex-col gap-6'>
          <div className='flex items-center justify-between gap-4'>
            <p className='text-muted-foreground text-sm'>
              Showing {filteredProducts.length === 0 ? 0 : startIndex + 1} to{' '}
              {Math.min(startIndex + PAGE_SIZE, filteredProducts.length)} of {filteredProducts.length} packages
            </p>
            <Button variant='outline' size='sm' className='lg:hidden' onClick={() => setMobileFiltersOpen(true)}>
              <IconPlaceholder
                lucide='FilterIcon'
                tabler='IconFilter'
                hugeicons='FilterIcon'
                phosphor='Funnel'
                remixicon='RiFilterLine'
              />
              Filters
            </Button>
          </div>

          {paginatedProducts.length > 0 ? (
            <div className='grid gap-6 sm:grid-cols-2 xl:grid-cols-3'>
              {paginatedProducts.map(product => (
                <motion.div key={product.id} layout='position' transition={{ duration: 0.35, ease: 'easeInOut' }}>
                  <ProductCard product={product} />
                </motion.div>
              ))}
            </div>
          ) : (
            <div className='flex flex-col items-center justify-center gap-2 rounded-lg border border-dashed py-16 text-center'>
              <p className='font-medium'>No packages found</p>
              <p className='text-muted-foreground text-sm'>Try adjusting your filters.</p>
            </div>
          )}

          {totalPages > 1 && (
            <Pagination>
              <PaginationContent>
                <PaginationItem>
                  <Button
                    className='disabled:pointer-events-none disabled:opacity-50'
                    variant='ghost'
                    onClick={goToPreviousPage}
                    disabled={!canPreviousPage}
                    aria-label='Go to previous page'
                    size='sm'
                  >
                    <IconPlaceholder
                      lucide='ChevronLeftIcon'
                      tabler='IconChevronLeft'
                      hugeicons='ArrowLeft01Icon'
                      phosphor='CaretLeftIcon'
                      remixicon='RiArrowLeftSLine'
                      aria-hidden='true'
                    />
                    Previous
                  </Button>
                </PaginationItem>
                {showLeftEllipsis && (
                  <PaginationItem>
                    <PaginationEllipsis />
                  </PaginationItem>
                )}
                {pages.map(page => {
                  const isActive = page === currentPageIndex + 1

                  return (
                    <PaginationItem key={page}>
                      <Button
                        size='icon-sm'
                        variant={isActive ? 'default' : 'ghost'}
                        className={cn(
                          !isActive &&
                            'text-primary hover:bg-primary/20 focus-visible:ring-primary/20 dark:focus-visible:ring-primary/40 bg-transparent'
                        )}
                        onClick={() => setPageIndex(page - 1)}
                        aria-current={isActive ? 'page' : undefined}
                      >
                        {page}
                      </Button>
                    </PaginationItem>
                  )
                })}
                {showRightEllipsis && (
                  <PaginationItem>
                    <PaginationEllipsis />
                  </PaginationItem>
                )}
                <PaginationItem>
                  <Button
                    className='disabled:pointer-events-none disabled:opacity-50'
                    variant='ghost'
                    onClick={goToNextPage}
                    disabled={!canNextPage}
                    aria-label='Go to next page'
                    size='sm'
                  >
                    Next
                    <IconPlaceholder
                      lucide='ChevronRightIcon'
                      tabler='IconChevronRight'
                      hugeicons='ArrowRight01Icon'
                      phosphor='CaretRightIcon'
                      remixicon='RiArrowRightSLine'
                      aria-hidden='true'
                    />
                  </Button>
                </PaginationItem>
              </PaginationContent>
            </Pagination>
          )}
        </div>
      </div>
    </section>
  )
}

export default CategoryFilter
