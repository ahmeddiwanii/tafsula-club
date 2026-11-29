"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import MemberLayout from "../../../../components/layout/member-layout"
import {
  MemberButton,
  MemberChip,
  MemberEmpty,
  MemberPageHeader,
  MemberPanel,
  MemberSectionTitle,
  MemberStat,
  friendlyStatus,
  statusTone,
} from "@/components/member/ui"
import { Calendar, MapPin, Clock } from "lucide-react"
import { format } from "date-fns"

export default function MemberEventsPage() {
  const [data, setData] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch("/api/users/me/events")
      .then((r) => r.json())
      .then((d) => setData(d))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  return (
    <MemberLayout>
      <div className="space-y-6 pb-12">
        <MemberPageHeader
          title="My events"
          subtitle="See the events you joined and what’s coming up."
          action={<MemberButton href="/events">Browse more</MemberButton>}
        />

        <div className="grid grid-cols-3 gap-3">
          <MemberStat label="Joined" value={data?.totalRegistered || 0} />
          <MemberStat label="Attended" value={data?.attendedCount || 0} />
          <MemberStat label="Feedback" value={data?.feedbackGiven || 0} />
        </div>

        <MemberPanel>
          <MemberSectionTitle title="Your events" />
          {loading ? (
            <div className="space-y-3">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="h-24 animate-pulse rounded-2xl border border-jasmine/5 bg-jasmine/[0.03]" />
              ))}
            </div>
          ) : !data?.registrations?.length ? (
            <MemberEmpty
              title="No events yet"
              body="When you join an event, it will show up here."
              action={<MemberButton href="/dashboard/member">Back to home</MemberButton>}
            />
          ) : (
            <div className="space-y-3">
              {data.registrations.map((reg: any) => (
                <Link
                  key={reg.id}
                  href={`/events/${reg.event.id}`}
                  className="flex flex-col gap-4 rounded-2xl border border-jasmine/10 bg-jasmine/[0.02] p-4 no-underline transition hover:bg-jasmine/[0.04] sm:flex-row sm:items-center"
                >
                  {reg.event.posterUrl ? (
                    <img
                      src={reg.event.posterUrl}
                      alt=""
                      className="h-28 w-full rounded-xl object-cover sm:h-20 sm:w-20"
                    />
                  ) : (
                    <div className="flex h-20 w-full items-center justify-center rounded-xl border border-jasmine/10 bg-pomegranate/10 text-pomegranate sm:w-20">
                      <Calendar className="h-7 w-7" />
                    </div>
                  )}

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <h3 className="text-lg font-semibold text-jasmine">{reg.event.title}</h3>
                        {reg.event.organization?.name ? (
                          <p className="mt-0.5 text-sm text-jasmine/45">{reg.event.organization.name}</p>
                        ) : null}
                      </div>
                      <MemberChip tone={statusTone(reg.status)}>
                        {friendlyStatus(reg.status) === reg.status
                          ? reg.status === "REGISTERED"
                            ? "Joined"
                            : friendlyStatus(reg.status)
                          : friendlyStatus(reg.status)}
                      </MemberChip>
                    </div>

                    <div className="mt-3 flex flex-wrap gap-4 text-sm text-jasmine/45">
                      <span className="inline-flex items-center gap-1.5">
                        <Clock className="h-3.5 w-3.5" />
                        {format(new Date(reg.event.startAt), "MMM d, yyyy")}
                      </span>
                      {reg.event.location ? (
                        <span className="inline-flex items-center gap-1.5">
                          <MapPin className="h-3.5 w-3.5" />
                          {reg.event.location}
                        </span>
                      ) : null}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </MemberPanel>
      </div>
    </MemberLayout>
  )
}
