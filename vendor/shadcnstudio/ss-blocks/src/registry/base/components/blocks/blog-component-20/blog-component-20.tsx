'use client'

// React Imports
import { useEffect, useMemo, useState } from 'react'

// Third-party Imports
import { motion } from 'motion/react'

// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  type CarouselApi
} from '@/components/ui/carousel'
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Pagination, PaginationContent, PaginationEllipsis, PaginationItem } from '@/components/ui/pagination'
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Separator } from '@/components/ui/separator'

// Hook Imports
import { usePagination } from '@/hooks/use-pagination'

// Util Imports
import { cn } from '@/lib/utils'

export type BlogPost = {
  slug: string
  images: string[]
  imageAlt: string
  category: string
  title: string
  excerpt: string
  author: string
  authorImage: string
  authorRole: string
  publishedAt: string
  readTime: string
}

const CATEGORY_ALL = 'All Categories'
const AUTHOR_ALL = 'All Authors'
const PAGE_SIZE = 6

type SortOrder = 'newest' | 'oldest'

const SORT_OPTIONS: { value: SortOrder; label: string }[] = [
  { value: 'newest', label: 'Newest First' },
  { value: 'oldest', label: 'Oldest First' }
]

const getInitials = (name: string) =>
  name
    .split(' ')
    .map(part => part[0])
    .join('')

const PostImageCarousel = ({ images, alt }: { images: string[]; alt: string }) => {
  const [api, setApi] = useState<CarouselApi>()
  const [selectedIndex, setSelectedIndex] = useState(0)

  useEffect(() => {
    if (!api) return

    const handleSelect = () => setSelectedIndex(api.selectedScrollSnap())

    handleSelect()
    api.on('select', handleSelect)

    return () => {
      api.off('select', handleSelect)
    }
  }, [api])

  if (images.length <= 1) {
    return (
      <img src={`${images[0]}?width=400&format=auto`} alt={alt} loading='lazy' className='h-48 w-full object-cover' />
    )
  }

  return (
    <Carousel setApi={setApi} className='group/carousel'>
      <CarouselContent className='ml-0'>
        {images.map((image, index) => (
          <CarouselItem key={image} className='pl-0'>
            <img
              src={`${image}?width=400&format=auto`}
              alt={`${alt} — photo ${index + 1}`}
              loading='lazy'
              className='h-48 w-full object-cover'
            />
          </CarouselItem>
        ))}
      </CarouselContent>
      <CarouselPrevious className='dark:bg-background dark:hover:bg-background left-2 size-7 border-none opacity-0 transition-opacity group-hover/carousel:opacity-100 disabled:opacity-0' />
      <CarouselNext className='dark:bg-background dark:hover:bg-background right-2 size-7 border-none opacity-0 transition-opacity group-hover/carousel:opacity-100 disabled:opacity-0' />
      <div className='absolute inset-x-0 bottom-2 flex items-center justify-center gap-1.5'>
        {images.map((image, index) => (
          <Button
            key={image}
            type='button'
            variant='ghost'
            size='icon-xs'
            aria-label={`Go to photo ${index + 1}`}
            onClick={() => api?.scrollTo(index)}
            className={cn(
              'h-1.5 min-w-0 rounded-full p-0 hover:bg-white',
              index === selectedIndex ? 'w-4 bg-white' : 'w-1.5 bg-white/60'
            )}
          />
        ))}
      </div>
    </Carousel>
  )
}

const PostCard = ({ post }: { post: BlogPost }) => {
  const publishedDate = new Date(post.publishedAt).toLocaleDateString('en-US', {
    month: 'short',
    day: '2-digit',
    year: 'numeric'
  })

  return (
    <Card className='h-full gap-4 overflow-hidden pt-0 shadow-none transition-shadow duration-300 hover:shadow-md'>
      <CardContent className='overflow-hidden px-0'>
        <PostImageCarousel images={post.images} alt={post.imageAlt} />
      </CardContent>
      <CardContent className='flex flex-1 flex-col gap-3'>
        <div className='flex items-center justify-between gap-2'>
          <Badge variant='secondary' className='w-fit'>
            {post.category}
          </Badge>
          <span className='text-muted-foreground flex items-center gap-1 text-xs'>
            <IconPlaceholder
              lucide='ClockIcon'
              tabler='IconClock'
              hugeicons='Clock01Icon'
              phosphor='ClockIcon'
              remixicon='RiTimeLine'
              className='size-3.5'
            />
            {post.readTime}
          </span>
        </div>

        <div className='flex-1 space-y-1.5'>
          <h3 className='line-clamp-2 text-lg font-semibold'>
            <a href={`#${post.slug}`}>{post.title}</a>
          </h3>
          <p className='text-muted-foreground line-clamp-2 text-sm'>{post.excerpt}</p>
        </div>

        <Separator />

        <div className='flex items-center gap-2'>
          <Avatar className='size-8'>
            <AvatarImage src={`${post.authorImage}?width=64&format=auto`} alt={post.author} />
            <AvatarFallback>{getInitials(post.author)}</AvatarFallback>
          </Avatar>
          <div className='flex flex-col'>
            <span className='text-sm font-medium'>{post.author}</span>
            <span className='text-muted-foreground text-xs'>{publishedDate}</span>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

const Blog = ({ posts }: { posts: BlogPost[] }) => {
  const categories = useMemo(() => [CATEGORY_ALL, ...Array.from(new Set(posts.map(post => post.category)))], [posts])
  const authors = useMemo(() => [AUTHOR_ALL, ...Array.from(new Set(posts.map(post => post.author)))], [posts])

  const categoryItems = useMemo(() => categories.map(option => ({ value: option, label: option })), [categories])
  const authorItems = useMemo(() => authors.map(option => ({ value: option, label: option })), [authors])

  const [search, setSearch] = useState('')
  const [category, setCategory] = useState<string>(CATEGORY_ALL)
  const [author, setAuthor] = useState<string>(AUTHOR_ALL)
  const [sortOrder, setSortOrder] = useState<SortOrder>('newest')
  const [pageIndex, setPageIndex] = useState(0)

  const filteredPosts = useMemo(() => {
    const query = search.trim().toLowerCase()

    const matched = posts.filter(post => {
      const matchesCategory = category === CATEGORY_ALL || post.category === category
      const matchesAuthor = author === AUTHOR_ALL || post.author === author

      const matchesSearch =
        query.length === 0 ||
        post.title.toLowerCase().includes(query) ||
        post.excerpt.toLowerCase().includes(query) ||
        post.author.toLowerCase().includes(query)

      return matchesCategory && matchesAuthor && matchesSearch
    })

    return [...matched].sort((a, b) => {
      const diff = new Date(a.publishedAt).getTime() - new Date(b.publishedAt).getTime()

      return sortOrder === 'newest' ? -diff : diff
    })
  }, [posts, category, author, search, sortOrder])

  const totalPages = Math.max(1, Math.ceil(filteredPosts.length / PAGE_SIZE))
  const currentPageIndex = Math.min(pageIndex, totalPages - 1)
  const startIndex = currentPageIndex * PAGE_SIZE

  const paginatedPosts = useMemo(
    () => filteredPosts.slice(startIndex, startIndex + PAGE_SIZE),
    [filteredPosts, startIndex]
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

  const handleSearchChange = (value: string) => {
    setSearch(value)
    setPageIndex(0)
  }

  const handleCategoryChange = (value: string) => {
    setCategory(value)
    setPageIndex(0)
  }

  const handleAuthorChange = (value: string) => {
    setAuthor(value)
    setPageIndex(0)
  }

  const handleSortChange = (value: SortOrder) => {
    setSortOrder(value)
    setPageIndex(0)
  }

  const handleReset = () => {
    setSearch('')
    setCategory(CATEGORY_ALL)
    setAuthor(AUTHOR_ALL)
    setSortOrder('newest')
    setPageIndex(0)
  }

  return (
    <section className='py-8 sm:py-16 lg:py-24'>
      <div className='mx-auto max-w-7xl px-4 sm:px-6 lg:px-8'>
        <div className='mx-auto mb-10 max-w-2xl space-y-4 text-center sm:mb-16'>
          <h2 className='text-2xl font-semibold sm:text-3xl lg:text-4xl'>From the Blog</h2>
          <p className='text-muted-foreground text-lg'>
            Guides, playbooks, and lessons on design, engineering, and growth from our team.
          </p>
        </div>

        <Card className='mb-8 shadow-none'>
          <CardHeader className='flex flex-row items-center justify-between'>
            <CardTitle className='flex items-center gap-2 text-lg'>
              <IconPlaceholder
                lucide='FunnelIcon'
                tabler='IconFilter'
                hugeicons='FilterIcon'
                phosphor='FunnelIcon'
                remixicon='RiFilterLine'
                className='size-5'
              />
              Filters
            </CardTitle>
            <Button variant='ghost' size='sm' onClick={handleReset}>
              <IconPlaceholder
                lucide='RefreshCcwIcon'
                tabler='IconRefresh'
                hugeicons='Refresh03Icon'
                phosphor='ArrowsCounterClockwiseIcon'
                remixicon='RiResetLeftLine'
                className='size-3.5'
              />
              Reset
            </Button>
          </CardHeader>
          <CardContent className='grid items-end gap-4 sm:grid-cols-2 lg:grid-cols-4'>
            <div className='flex flex-col gap-1.5'>
              <Label htmlFor='blog-search'>Search Articles</Label>
              <div className='relative'>
                <IconPlaceholder
                  lucide='SearchIcon'
                  tabler='IconSearch'
                  hugeicons='SearchIcon'
                  phosphor='MagnifyingGlassIcon'
                  remixicon='RiSearchLine'
                  className='text-muted-foreground absolute top-2.5 left-2.5 size-4'
                />
                <Input
                  id='blog-search'
                  value={search}
                  onChange={e => handleSearchChange(e.target.value)}
                  placeholder='Search by title or author'
                  className='pl-8'
                />
              </div>
            </div>

            <div className='flex flex-col gap-1.5'>
              <Label htmlFor='blog-category'>Category</Label>
              <Select
                items={categoryItems}
                value={category}
                onValueChange={value => value && handleCategoryChange(value)}
              >
                <SelectTrigger id='blog-category' className='w-full'>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    {categories.map(option => (
                      <SelectItem key={option} value={option}>
                        {option}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </div>

            <div className='flex flex-col gap-1.5'>
              <Label htmlFor='blog-sort'>Sort By</Label>
              <Select
                items={SORT_OPTIONS}
                value={sortOrder}
                onValueChange={value => value && handleSortChange(value as SortOrder)}
              >
                <SelectTrigger id='blog-sort' className='w-full'>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    {SORT_OPTIONS.map(option => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </div>

            <div className='flex flex-col gap-1.5'>
              <Label htmlFor='blog-author'>Author</Label>
              <Select items={authorItems} value={author} onValueChange={value => value && handleAuthorChange(value)}>
                <SelectTrigger id='blog-author' className='w-full'>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    {authors.map(option => (
                      <SelectItem key={option} value={option}>
                        {option}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        <p className='text-muted-foreground mb-6 text-sm'>
          Showing {filteredPosts.length === 0 ? 0 : startIndex + 1} to{' '}
          {Math.min(startIndex + PAGE_SIZE, filteredPosts.length)} of {filteredPosts.length} articles
        </p>

        {paginatedPosts.length > 0 ? (
          <div className='grid gap-6 sm:grid-cols-2 xl:grid-cols-3'>
            {paginatedPosts.map(post => (
              <motion.div key={post.slug} layout='position' transition={{ duration: 0.35, ease: 'easeInOut' }}>
                <PostCard post={post} />
              </motion.div>
            ))}
          </div>
        ) : (
          <Empty className='rounded-lg border border-dashed py-16'>
            <EmptyHeader>
              <EmptyMedia variant='icon' className='size-12'>
                <IconPlaceholder
                  lucide='SearchXIcon'
                  tabler='IconSearchOff'
                  hugeicons='SearchRemoveIcon'
                  phosphor='MagnifyingGlassIcon'
                  remixicon='RiSearchLine'
                  className='size-7'
                />
              </EmptyMedia>
              <EmptyTitle className='text-base'>No articles found</EmptyTitle>
              <EmptyDescription>Try adjusting your search or filters.</EmptyDescription>
            </EmptyHeader>
          </Empty>
        )}

        {totalPages > 1 && (
          <Pagination className='mt-8'>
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
    </section>
  )
}

export default Blog
