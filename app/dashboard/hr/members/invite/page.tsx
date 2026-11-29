"use client"

import type React from "react"
import { useState } from "react"
import { useRouter } from "next/navigation"
import { useSession } from "next-auth/react"
import Link from "next/link"
import { HRLayout } from "../../../../../components/layout/hr-layout"
import { Button } from "../../../../../components/ui/button"
import { Input } from "../../../../../components/ui/input"
import { Label } from "../../../../../components/ui/label"
import { Alert, AlertDescription, AlertTitle } from "../../../../../components/ui/alert"
import { CheckCircle2, Copy, Check } from "lucide-react"

export default function InviteMemberPage() {
  const router = useRouter()
  const { data: session, status } = useSession()
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)
  const [inviteUrl, setInviteUrl] = useState<string | null>(null)
  const [emailWarning, setEmailWarning] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError(null)
    setSuccess(false)
    setInviteUrl(null)
    setEmailWarning(null)
    setCopied(false)

    if (!session?.user.organizationId) {
      setError("You are not associated with a club")
      setIsLoading(false)
      return
    }

    try {
      const response = await fetch("/api/users/invite", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim() || undefined,
          email: email.trim(),
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        setError(data.error || "Failed to send invite")
        setIsLoading(false)
        return
      }

      setSuccess(true)
      setInviteUrl(data.inviteUrl || null)
      if (data.emailSent === false) {
        setEmailWarning(data.warning || "Email could not be sent. Copy the link below.")
      }
      setName("")
      setEmail("")
    } catch {
      setError("Something went wrong. Please try again.")
    } finally {
      setIsLoading(false)
    }
  }

  const copyLink = async () => {
    if (!inviteUrl) return
    try {
      await navigator.clipboard.writeText(inviteUrl)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      setError("Could not copy link")
    }
  }

  if (status === "unauthenticated") {
    router.push("/auth/login")
    return null
  }

  if (status === "authenticated" && session.user.role !== "HR") {
    router.push("/dashboard")
    return null
  }

  return (
    <HRLayout>
      <div className="mx-auto flex max-w-xl flex-col gap-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2
              className="text-2xl font-semibold tracking-tight text-soot sm:text-3xl"
              style={{ fontFamily: "Fraunces, serif" }}
            >
              Invite a member
            </h2>
            <p className="mt-1 text-sm text-soot/55">
              We email them a link. They sign in or create an account, then join your club.
            </p>
          </div>
          <Button
            variant="outline"
            asChild
            className="rounded-full border-soot/15 bg-white text-soot hover:bg-jasmine"
          >
            <Link href="/dashboard/hr/members">Back to members</Link>
          </Button>
        </div>

        <div className="rounded-2xl border border-soot/10 bg-white p-6 shadow-sm sm:p-8">
          <h3 className="text-lg font-semibold text-soot">Send an invite link</h3>
          <p className="mt-1 text-sm text-soot/55">
            Already on Tafsula? They sign in and accept. New? They sign up from the same link.
            After approval, they can switch clubs from <b>Organizations</b> in the top bar.
          </p>

          {error && (
            <Alert variant="destructive" className="mt-4">
              <AlertTitle>Error</AlertTitle>
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {success && (
            <Alert className="mt-4 border-tile/30 bg-tile/10 text-soot">
              <CheckCircle2 className="h-4 w-4 text-tile" />
              <AlertTitle>{emailWarning ? "Invite link ready" : "Invite email sent"}</AlertTitle>
              <AlertDescription className="space-y-3">
                {emailWarning ? <p>{emailWarning}</p> : <p>They’ll get an email with your club invite link.</p>}
                {inviteUrl ? (
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                    <code className="flex-1 truncate rounded-xl border border-soot/10 bg-white px-3 py-2 text-xs text-soot">
                      {inviteUrl}
                    </code>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={copyLink}
                      className="h-10 shrink-0 rounded-full border-soot/15"
                    >
                      {copied ? <Check className="mr-1 h-4 w-4" /> : <Copy className="mr-1 h-4 w-4" />}
                      {copied ? "Copied" : "Copy link"}
                    </Button>
                  </div>
                ) : null}
              </AlertDescription>
            </Alert>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name" className="text-soot/70">
                Name <span className="font-normal text-soot/40">(optional)</span>
              </Label>
              <Input
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ahmed"
                className="h-11 rounded-xl border-soot/15 bg-jasmine/40 text-soot"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email" className="text-soot/70">
                Email
              </Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder="friend@email.com"
                className="h-11 rounded-xl border-soot/15 bg-jasmine/40 text-soot"
              />
            </div>
            <Button
              type="submit"
              disabled={isLoading}
              className="hr-on-dark h-11 w-full rounded-full bg-pomegranate text-jasmine hover:bg-pomegranate/90"
            >
              {isLoading ? "Sending…" : "Send invite link"}
            </Button>
          </form>
        </div>
      </div>
    </HRLayout>
  )
}
