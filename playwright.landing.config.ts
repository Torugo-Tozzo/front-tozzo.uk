import { defineConfig } from '@playwright/test'
import base from './playwright.config'

// Regenerates the product screenshots of the landing (bun run landing:shots).
// They are app assets, not test references: see public/images/landing/SOURCES.md.
export default defineConfig(base, {
  testDir: './e2e/landing',
  testMatch: '**/*.capture.ts',
  outputDir: './test-results/landing',
})
