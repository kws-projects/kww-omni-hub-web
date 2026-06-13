import { useDocumentTitle } from '@/hooks/useDocumentTitle'

import { Footer } from './Footer'
import { HeroSection } from './HeroSection'
import { FlowFieldSketch } from './sketches/FlowFieldSketch'
import { ToolsSection } from './ToolsSection'
import { TopNavbar } from './TopNavbar'

export function HomePage() {
  useDocumentTitle()

  return (
    <div className="flex h-full flex-col">
      <TopNavbar />

      <div className="relative flex flex-1 flex-col min-h-0 overflow-hidden">
        <FlowFieldSketch />
        <HeroSection />
        <ToolsSection />
      </div>

      <Footer />
    </div>
  )
}
