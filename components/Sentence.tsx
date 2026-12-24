import { ReactNode } from 'react'

export const linkStyle =
  'font-medium text-primary-700 hover:text-primary-800 dark:text-primary-500 dark:hover:text-primary-400'

// A tool as a sentence. The parts you can change are slots, and the result is an Answer.
export const Sentence = ({ children }: { children: ReactNode }) => (
  <p className="text-xl leading-[1.9] text-gray-700 [text-wrap:pretty] dark:text-gray-300 sm:text-[1.625rem] sm:leading-[1.75]">
    {children}
  </p>
)

export const Answer = ({ children }: { children: ReactNode }) => (
  <output className="font-bold tabular-nums text-gray-900 dark:text-gray-100">{children}</output>
)

export const Note = ({ children }: { children: ReactNode }) => (
  <p className="mt-3 max-w-prose leading-7 text-gray-600 [text-wrap:pretty] dark:text-gray-400">
    {children}
  </p>
)

export const Heading = ({ children }: { children: ReactNode }) => (
  <h2 className="text-2xl font-bold leading-8 tracking-tight text-gray-900 dark:text-gray-100">
    {children}
  </h2>
)
