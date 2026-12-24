import { onCleanup, onMount } from 'solid-js'

const DURATION_MS = 500
const STAGGER_MS = 90

/**
 * Ref for a container: each direct child fades in and rises when it enters
 * the screen, once. What is on screen at load, and everything for people who
 * ask for reduced motion, is shown at once.
 */
export function revealChildren(container: HTMLElement) {
  onMount(() => {
    if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const items = [...container.children].filter((child): child is HTMLElement =>
      child instanceof HTMLElement && child.getBoundingClientRect().top > window.innerHeight)
    if (!items.length) return

    const observer = new IntersectionObserver((entries) => {
      entries.filter((entry) => entry.isIntersecting).forEach((entry, index) => {
        const item = entry.target as HTMLElement
        observer.unobserve(item)
        item.style.opacity = ''
        item.animate(
          [{ opacity: 0, transform: 'translateY(24px)' }, { opacity: 1, transform: 'none' }],
          { duration: DURATION_MS, delay: index * STAGGER_MS, easing: 'cubic-bezier(0.2, 0, 0, 1)', fill: 'backwards' },
        )
      })
    }, { rootMargin: '0px 0px -10% 0px' })

    for (const item of items) {
      item.style.opacity = '0'
      observer.observe(item)
    }
    // The keyboard can reach a link before the scroll does.
    const showFocused = (event: FocusEvent) => {
      const item = items.find((candidate) => candidate.contains(event.target as Node))
      if (item) { observer.unobserve(item); item.style.opacity = '' }
    }
    container.addEventListener('focusin', showFocused)
    onCleanup(() => { observer.disconnect(); container.removeEventListener('focusin', showFocused) })
  })
}
