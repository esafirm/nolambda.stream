import siteMetadata from '@/data/siteMetadata'

export default function Headline({ children, className = '' }) {
  return (
    <div
      className={`flex flex-col gap-x-16 gap-y-5 lg:flex-row lg:items-end lg:justify-between ${className}`}
    >
      <h1 className="text-[clamp(2.6rem,7.2vw,6.5rem)] font-bold leading-[0.95] tracking-[-0.045em] text-gray-900 dark:text-gray-100 lg:whitespace-nowrap">
        {siteMetadata.title}
      </h1>
      {children}
    </div>
  )
}
