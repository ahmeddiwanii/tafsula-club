"use client"

import { signOut, useSession } from "next-auth/react"
import { Button } from "@/components/ui/button"
import { Snowflake } from "lucide-react"

export default function MemberPausedPage() {
  const { data: session } = useSession()

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#F7F3EA] px-5 py-12 text-[#161210]">
      <Snowflake className="mb-4 h-12 w-12 text-[#1F5C57]" />
      <h1
        className="mb-3 text-2xl font-semibold text-center"
        style={{ fontFamily: "Fraunces, Georgia, serif" }}
      >
        Your access is paused
      </h1>
      <p className="mb-8 max-w-md text-center text-sm text-[#161210]/65 leading-relaxed">
        {session?.user?.name ? `${session.user.name.split(" ")[0]}, your` : "Your"} club bureau
        temporarily paused your dashboard. Contact them if you think this is a mistake.
      </p>
      <Button
        type="button"
        onClick={() => signOut({ callbackUrl: "/" })}
        className="h-11 rounded-full bg-[#161210] px-6 font-semibold text-[#F7F3EA]"
      >
        Sign out
      </Button>
    </div>
  )
}