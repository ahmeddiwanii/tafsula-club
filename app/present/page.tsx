"use client"

import { PresentationShell } from "@/components/present/PresentationShell"

/**
 * Isolated cinematic presentation — does not use the main site chrome.
 * Open `/present` fullscreen for defense / university demo.
 */
export default function PresentPage() {
  return <PresentationShell />
}
