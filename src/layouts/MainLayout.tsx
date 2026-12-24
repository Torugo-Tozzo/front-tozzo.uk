import { Show, Suspense, type JSX } from "solid-js"
import { useLocation } from "@solidjs/router"

import { Navbar } from "@/components/Navbar"
import { Footer } from "@/components/Footer"
import { LoadingOverlay } from "@/components/LoadingOverlay"
import { LandingNav } from "@/components/landing/LandingNav"

export default function MainLayout(props: { children?: JSX.Element }) {
  const location = useLocation()

  return (
    <div class="min-h-screen flex flex-col">
      <Show when={location.pathname === "/"} fallback={<Navbar />}>
        <Navbar><LandingNav /></Navbar>
      </Show>
      <Suspense fallback={<LoadingOverlay />}>
        <main class="flex-1">
          {props.children}
        </main>
        <Footer />
      </Suspense>
    </div>
  )
}
