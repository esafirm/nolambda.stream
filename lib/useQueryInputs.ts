import { useLayoutEffect } from 'react'
import { useRouter } from 'next/router'

// Fills a tool with the numbers typed on /tools, e.g. /tools/fire-calculator?age=30
export default function useQueryInputs(setters: Record<string, (value: string) => void>) {
  const { isReady, query } = useRouter()

  // Before paint, and only once, so it never overwrites what is typed in the tool
  useLayoutEffect(() => {
    if (!isReady) return
    Object.entries(setters).forEach(([name, set]) => {
      const value = query[name]
      if (typeof value === 'string' && /^\d+\.?\d*$/.test(value)) set(String(Number(value)))
    })
  }, [isReady])
}
