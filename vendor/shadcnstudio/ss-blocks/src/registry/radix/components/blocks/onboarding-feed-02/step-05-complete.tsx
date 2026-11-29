const CompleteStep = () => {
  return (
    <div className='relative flex flex-col gap-6'>
      {/* Summary list */}
      <div className='bg-card flex max-h-118 items-center justify-center rounded-xl max-lg:overflow-hidden'>
        <img
          src='https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/auth/image-1.png'
          alt='dashboard'
          className='size-full rounded-xl object-contain dark:hidden'
        />
        <img
          src='https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/auth/image-1-dark.png'
          alt='dashboard'
          className='hidden size-full rounded-xl object-contain dark:inline-block'
        />
      </div>

      {/* Encouraging note */}
      <div className='from-background absolute bottom-0 z-1 h-1/2 w-full bg-linear-to-t to-transparent' />
      <p className='text-muted-foreground z-2 text-center text-sm'>
        Hit <span className='text-foreground font-semibold'>Go to Dashboard</span> on the left to start exploring.
      </p>
    </div>
  )
}

export default CompleteStep
