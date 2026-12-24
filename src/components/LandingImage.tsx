import { createSignal, onCleanup, onMount } from 'solid-js'

// A local transparent pixel keeps the img element while the screenshot stays
// off the network. Unlike native lazy loading, nearby offscreen images cannot
// compete with the hero on a mobile connection, and the image of the inactive
// theme (display: none) is never requested.
const PLACEHOLDER = 'data:image/gif;base64,R0lGODlhAQABAAD/ACwAAAAAAQABAAACADs='

export function LandingImage(props: { src: string; mobileSrc?: string; alt: string; class: string; priority?: boolean }) {
  let image!: HTMLImageElement
  let observer: IntersectionObserver | undefined
  const [visible, setVisible] = createSignal(false)
  onMount(() => {
    if (!('IntersectionObserver' in window)) { setVisible(true); return }
    observer = new IntersectionObserver(entries => {
      if (!entries.some(entry => entry.isIntersecting)) return
      setVisible(true)
      observer?.disconnect()
    })
    observer.observe(image)
  })
  onCleanup(() => observer?.disconnect())
  return (
    <picture class="contents">
      {props.mobileSrc && <source media="(max-width: 767px)" srcset={visible() ? props.mobileSrc : PLACEHOLDER} />}
      <img
        ref={image}
        src={visible() ? props.src : PLACEHOLDER}
        data-landing-src={props.src}
        alt={props.alt}
        class={props.class}
        decoding="async"
        fetchpriority={props.priority ? 'high' : undefined}
      />
    </picture>
  )
}
