"use client"

import { useState, useEffect } from "react"
import { useParams, useRouter } from "next/navigation"
import Link from "next/link"
import { Card, CardContent, CardHeader, CardTitle } from "../../../../../../components/ui/card"
import { Button } from "../../../../../../components/ui/button"
import { HRLayout } from "../../../../../../components/layout/hr-layout"
import { ArrowLeft, Download, Printer, QrCode, Loader2 } from "lucide-react"

interface Event {
  id: string
  title: string
  qrCodeUrl?: string
  qrCodeData?: string
  startAt?: string
  venue?: string
  location?: string
}

const PRINT_MESSAGE = "Scan to verify you’re here"

export default function EventQRCodePage() {
  const params = useParams()
  const router = useRouter()
  const eventId = params.id as string

  const [event, setEvent] = useState<Event | null>(null)
  const [loading, setLoading] = useState(true)
  const [generating, setGenerating] = useState(false)

  useEffect(() => {
    fetchEvent()
  }, [eventId])

  const fetchEvent = async () => {
    try {
      const response = await fetch(`/api/events/${eventId}`)
      if (response.ok) {
        setEvent(await response.json())
      } else {
        router.push("/dashboard/hr/events")
      }
    } catch {
      router.push("/dashboard/hr/events")
    } finally {
      setLoading(false)
    }
  }

  const generateQRCode = async () => {
    setGenerating(true)
    try {
      const response = await fetch(`/api/events/${eventId}/qr-code`, { method: "POST" })
      if (response.ok) await fetchEvent()
    } finally {
      setGenerating(false)
    }
  }

  const handlePrint = () => window.print()

  const handleDownload = () => {
    if (!event?.qrCodeUrl) return
    const link = document.createElement("a")
    link.href = event.qrCodeUrl
    link.download = `qr-code-${event.title.replace(/\s+/g, "-").toLowerCase()}.png`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  if (loading) {
    return (
      <HRLayout>
        <div className="flex items-center justify-center min-h-[400px]">
          <Loader2 className="w-8 h-8 animate-spin" />
        </div>
      </HRLayout>
    )
  }

  if (!event) {
    return (
      <HRLayout>
        <div className="text-center py-12">
          <p>Event not found</p>
          <Link href="/dashboard/hr/events">
            <Button className="mt-4">Back to Events</Button>
          </Link>
        </div>
      </HRLayout>
    )
  }

  return (
    <HRLayout>
      <style jsx global>{`
        @media print {
          body * { visibility: hidden !important; }
          .qr-print-sheet, .qr-print-sheet * { visibility: visible !important; }
          .qr-print-sheet {
            position: fixed !important;
            inset: 0 !important;
            display: flex !important;
            align-items: center !important;
            justify-content: center !important;
            background: white !important;
            z-index: 99999 !important;
          }
          .no-print { display: none !important; }
        }
      `}</style>

      <div className="space-y-6 no-print">
        <div className="flex items-center gap-4">
          <Link href={`/dashboard/hr/events/${eventId}`} className="text-gray-600 hover:text-gray-900">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-2xl font-bold">QR Code for {event.title}</h1>
            <p className="text-muted-foreground">
              Print for the entrance — scanners must be on-site (GPS). First 5 check-ins set the venue range.
            </p>
          </div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <QrCode className="w-5 h-5" />
              Event check-in QR
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {event.qrCodeUrl ? (
              <div className="text-center space-y-4">
                <div className="inline-block p-4 bg-white border-2 border-gray-200 rounded-lg">
                  <img src={event.qrCodeUrl} alt="Event QR Code" className="w-64 h-64" />
                </div>
                <div className="text-sm text-gray-600">
                  <p><strong>Event:</strong> {event.title}</p>
                  {event.qrCodeData && <p><strong>Code:</strong> {event.qrCodeData}</p>}
                </div>
                <div className="flex gap-4 justify-center flex-wrap">
                  <Button onClick={handlePrint} variant="outline">
                    <Printer className="w-4 h-4 mr-2" />
                    Print poster
                  </Button>
                  <Button onClick={handleDownload} variant="outline">
                    <Download className="w-4 h-4 mr-2" />
                    Download PNG
                  </Button>
                </div>
                <Button onClick={generateQRCode} disabled={generating} variant="outline">
                  {generating ? "Updating…" : "Refresh QR (phone check-in link)"}
                </Button>
              </div>
            ) : (
              <div className="text-center space-y-4">
                <QrCode className="w-16 h-16 mx-auto text-gray-400" />
                <div>
                  <h3 className="text-lg font-medium text-gray-900">No QR code yet</h3>
                  <p className="text-gray-600">Generate one for attendees to scan at the door.</p>
                </div>
                <Button onClick={generateQRCode} disabled={generating}>
                  {generating ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Generating...
                    </>
                  ) : (
                    <>
                      <QrCode className="w-4 h-4 mr-2" />
                      Generate QR Code
                    </>
                  )}
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Print-only poster */}
      {event.qrCodeUrl && (
        <div className="qr-print-sheet hidden print:flex">
          <div
            style={{
              width: "100%",
              maxWidth: 520,
              textAlign: "center",
              fontFamily: "Georgia, 'Times New Roman', serif",
              color: "#161210",
              padding: 32,
            }}
          >
            <p style={{ letterSpacing: "0.28em", textTransform: "uppercase", fontSize: 12, marginBottom: 12 }}>
              Tafsula check-in
            </p>
            <h1 style={{ fontSize: 36, lineHeight: 1.15, margin: "0 0 8px" }}>{event.title}</h1>
            <p style={{ fontSize: 18, fontStyle: "italic", marginBottom: 28 }}>{PRINT_MESSAGE}</p>
            <img
              src={event.qrCodeUrl}
              alt="QR"
              style={{ width: 280, height: 280, margin: "0 auto 20px", display: "block" }}
            />
            <p style={{ fontSize: 14, opacity: 0.7 }}>
              Open with your phone · GPS must match the venue
            </p>
            {(event.venue || event.location) && (
              <p style={{ fontSize: 13, marginTop: 8 }}>{event.venue || event.location}</p>
            )}
          </div>
        </div>
      )}
    </HRLayout>
  )
}
