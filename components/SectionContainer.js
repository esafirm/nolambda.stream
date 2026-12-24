export default function SectionContainer({ children, wide = false }) {
  const width = wide ? 'max-w-[90rem] lg:px-10' : 'max-w-3xl xl:max-w-5xl xl:px-0'
  return <div className={`mx-auto px-4 sm:px-6 ${width}`}>{children}</div>
}
