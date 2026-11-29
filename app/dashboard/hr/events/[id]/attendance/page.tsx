"use client"

import { useState, useEffect } from "react"
import { useParams, useRouter } from "next/navigation"
import Link from "next/link"
import { Card, CardContent, CardHeader, CardTitle } from "../../../../../../components/ui/card"
import { Button } from "../../../../../../components/ui/button"
import { Badge } from "../../../../../../components/ui/badge"
import { HRLayout } from "../../../../../../components/layout/hr-layout"
import { ArrowLeft, CheckCircle, XCircle, Clock, Users, Loader2, Shield } from "lucide-react"

interface Person {
  userId: string
  name: string
  email: string
  phone?: string | null
  registrationId?: string
  registeredAt?: string
  status: string
  checkInTime?: string
  checkInLat?: number | null
  checkInLng?: number | null
}

interface AttendanceData {
  event?: { id: string; title: string; status: string }
  attended: Person[]
  excused: Person[]
  notAttended: Person[]
  summary: {
    totalRegistered: number
    totalAttended: number
    totalExcused: number
    totalAbsent: number
    noShowRate: string
  }
}

export default function EventAttendancePage() {
  const params = useParams()
  const router = useRouter()
  const eventId = params.id as string

  const [attendanceData, setAttendanceData] = useState<AttendanceData | null>(null)
  const [loading, setLoading] = useState(true)
  const [marking, setMarking] = useState<string | null>(null)

  useEffect(() => {
    fetchAttendance()
  }, [eventId])

  const fetchAttendance = async () => {
    try {
      const response = await fetch(`/api/events/${eventId}/attendance`)
      if (response.ok) {
        const data = await response.json()
        setAttendanceData({
          ...data,
          excused: data.excused || [],
        })
      } else {
        router.push("/dashboard/hr/events")
      }
    } catch (error) {
      console.error("Failed to fetch attendance:", error)
      router.push("/dashboard/hr/events")
    } finally {
      setLoading(false)
    }
  }

  const markAttendance = async (userId: string, status: string) => {
    setMarking(`${userId}:${status}`)
    try {
      const response = await fetch(`/api/events/${eventId}/attendance`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, status }),
      })
      if (response.ok) await fetchAttendance()
    } catch (error) {
      console.error("Error marking attendance:", error)
    } finally {
      setMarking(null)
    }
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "ATTENDED":
        return <Badge className="bg-green-100 text-green-800">Present</Badge>
      case "EXCUSED":
        return <Badge className="bg-amber-100 text-amber-900">Excused</Badge>
      case "NOT_ATTENDED":
        return <Badge variant="secondary">Absent</Badge>
      case "PARTIAL":
        return <Badge className="bg-yellow-100 text-yellow-800">Partial</Badge>
      default:
        return <Badge variant="outline">{status}</Badge>
    }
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

  if (!attendanceData) {
    return (
      <HRLayout>
        <div className="text-center py-12">
          <p>Failed to load attendance data</p>
          <Link href="/dashboard/hr/events">
            <Button className="mt-4">Back to Events</Button>
          </Link>
        </div>
      </HRLayout>
    )
  }

  const isDone = attendanceData.event?.status === "COMPLETED"

  return (
    <HRLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-4">
            <Link href={`/dashboard/hr/events/${eventId}`} className="text-gray-600 hover:text-gray-900">
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <div>
              <h1 className="text-2xl font-bold">
                {isDone ? "Final attendance" : "Event attendance"}
              </h1>
              <p className="text-muted-foreground">
                {attendanceData.event?.title || "Manage present, absent, and excused"}
                {isDone ? " — event marked Done" : ""}
              </p>
            </div>
          </div>
          <Link href={`/dashboard/hr/events/${eventId}/qr`}>
            <Button variant="outline">QR check-in</Button>
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-6 text-center">
              <Users className="w-8 h-8 mx-auto mb-2 text-blue-600" />
              <div className="text-2xl font-bold">{attendanceData.summary.totalRegistered}</div>
              <p className="text-sm text-gray-600">Registered</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6 text-center">
              <CheckCircle className="w-8 h-8 mx-auto mb-2 text-green-600" />
              <div className="text-2xl font-bold">{attendanceData.summary.totalAttended}</div>
              <p className="text-sm text-gray-600">Present</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6 text-center">
              <Shield className="w-8 h-8 mx-auto mb-2 text-amber-600" />
              <div className="text-2xl font-bold">{attendanceData.summary.totalExcused || 0}</div>
              <p className="text-sm text-gray-600">Excused</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6 text-center">
              <XCircle className="w-8 h-8 mx-auto mb-2 text-red-600" />
              <div className="text-2xl font-bold">{attendanceData.summary.totalAbsent}</div>
              <p className="text-sm text-gray-600">Absent ({attendanceData.summary.noShowRate}%)</p>
            </CardContent>
          </Card>
        </div>

        <PeopleCard
          title={`Present (${attendanceData.attended.length})`}
          icon={<CheckCircle className="w-5 h-5 text-green-600" />}
          people={attendanceData.attended}
          empty="No one checked in yet"
          renderActions={(p) => (
            <>
              {getStatusBadge(p.status)}
              <Button size="sm" variant="outline" onClick={() => markAttendance(p.userId, "EXCUSED")} disabled={!!marking}>
                Excuse
              </Button>
              <Button size="sm" variant="outline" onClick={() => markAttendance(p.userId, "NOT_ATTENDED")} disabled={!!marking}>
                Mark absent
              </Button>
            </>
          )}
        />

        <PeopleCard
          title={`Excused (${attendanceData.excused.length})`}
          icon={<Shield className="w-5 h-5 text-amber-600" />}
          people={attendanceData.excused}
          empty="No excused absences"
          renderActions={(p) => (
            <>
              {getStatusBadge(p.status)}
              <Button size="sm" onClick={() => markAttendance(p.userId, "ATTENDED")} disabled={!!marking}>
                Mark present
              </Button>
              <Button size="sm" variant="outline" onClick={() => markAttendance(p.userId, "NOT_ATTENDED")} disabled={!!marking}>
                Absent
              </Button>
            </>
          )}
        />

        <PeopleCard
          title={`Absent (${attendanceData.notAttended.length})`}
          icon={<XCircle className="w-5 h-5 text-red-600" />}
          people={attendanceData.notAttended}
          empty="Everyone is accounted for"
          renderActions={(p) => (
            <>
              {getStatusBadge(p.status)}
              <Button
                size="sm"
                onClick={() => markAttendance(p.userId, "ATTENDED")}
                disabled={marking === `${p.userId}:ATTENDED`}
              >
                {marking === `${p.userId}:ATTENDED` ? <Loader2 className="w-3 h-3 animate-spin" /> : "Present"}
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => markAttendance(p.userId, "EXCUSED")}
                disabled={marking === `${p.userId}:EXCUSED`}
              >
                Excuse
              </Button>
            </>
          )}
        />
      </div>
    </HRLayout>
  )
}

function PeopleCard({
  title,
  icon,
  people,
  empty,
  renderActions,
}: {
  title: string
  icon: React.ReactNode
  people: Person[]
  empty: string
  renderActions: (p: Person) => React.ReactNode
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          {icon}
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent>
        {people.length > 0 ? (
          <div className="space-y-4">
            {people.map((person) => (
              <div key={person.userId} className="flex items-center justify-between gap-4 p-4 border rounded-lg flex-wrap">
                <div>
                  <p className="font-medium">{person.name}</p>
                  <p className="text-sm text-gray-600">{person.email}</p>
                  {person.phone && <p className="text-sm text-gray-600">Phone: {person.phone}</p>}
                  {person.checkInTime && (
                    <p className="text-xs text-gray-500 flex items-center gap-1 mt-1">
                      <Clock className="w-3 h-3" />
                      Checked in: {new Date(person.checkInTime).toLocaleString()}
                    </p>
                  )}
                  {person.registeredAt && !person.checkInTime && (
                    <p className="text-xs text-gray-500 mt-1">
                      Registered: {new Date(person.registeredAt).toLocaleDateString()}
                    </p>
                  )}
                </div>
                <div className="flex items-center gap-2 flex-wrap">{renderActions(person)}</div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-gray-600 text-center py-4">{empty}</p>
        )}
      </CardContent>
    </Card>
  )
}
