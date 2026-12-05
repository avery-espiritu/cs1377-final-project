import { useEffect, useRef } from 'react'

/** Moves focus to the first h1 inside the returned ref whenever `key` changes (not on first render). */
export function useFocusOnChange<T extends HTMLElement>(key: unknown) {
  const ref = useRef<T>(null)
  const previous = useRef(key)
  useEffect(() => {
    if (previous.current === key) return
    previous.current = key
    const heading = ref.current?.querySelector<HTMLElement>('h1')
    if (!heading) return
    heading.tabIndex = -1
    heading.focus()
  }, [key])
  return ref
}
