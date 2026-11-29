"use client"

import { useState, useEffect, useRef } from "react"
import { useRouter, useParams } from "next/navigation"
import { useSession } from "next-auth/react"
import MemberLayout from "@/components/layout/member-layout"
import { format } from "date-fns"
import { 
  ArrowLeft, 
  Zap, 
  Target, 
  Users, 
  Calendar,
  AlertCircle,
  CheckCircle2,
  Shield,
  Clock,
  Briefcase,
  MessageSquare,
  Paperclip,
  Send,
  UploadCloud,
  Check
} from "lucide-react"
import { motion } from "framer-motion"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { toast } from "sonner"
import Link from "next/link"

interface TaskAssignment {
  id: string
  userId: string
  status: string
  approvalStatus: string
  submittedAt?: string
  approvedAt?: string
  creditsAwarded: number
  approvalComment?: string
  memberDocumentName?: string
  memberDocumentUrl?: string
  user: { id: string; name: string }
}

interface Task {
  id: string
  title: string
  description?: string
  status: string
  priority: string
  dueDate?: string
  hrDocumentName?: string
  hrDocumentUrl?: string
  team: { id: string, name: string, purpose: string }
  createdBy: { name: string }
  assignments: TaskAssignment[]
}

interface Comment {
  id: string
  content: string
  createdAt: string
  user: { name: string; role: string }
}

export default function MemberTaskTerminalPage() {
  const router = useRouter()
  const { id } = useParams()
  const { data: session } = useSession()
  
  const [task, setTask] = useState<Task | null>(null)
  const [assignment, setAssignment] = useState<TaskAssignment | null>(null)
  const [comments, setComments] = useState<Comment[]>([])
  const [newComment, setNewComment] = useState("")
  const [loading, setLoading] = useState(true)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }

  useEffect(() => {
    scrollToBottom()
  }, [comments])
  
  const [memberDocName, setMemberDocName] = useState("")
  const [memberDocUrl, setMemberDocUrl] = useState("")
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (id && session?.user?.id) {
      fetchTask()
      fetchComments()
      
      const interval = setInterval(() => {
        fetchComments()
      }, 3000)

      return () => clearInterval(interval)
    }
  }, [id, session])

  const fetchTask = async () => {
    try {
      const res = await fetch(`/api/teams/tasks/${id}`)
      if (!res.ok) throw new Error("Task not found")
      const data = await res.json()
      setTask(data.task)
      
      const myAssignment = data.task.assignments.find((a: TaskAssignment) => a.userId === session?.user?.id)
      if (myAssignment) {
        setAssignment(myAssignment)
      }
      setLoading(false)
    } catch (error) {
      console.error("Error fetching task:", error)
      setLoading(false)
      toast.error("Could not load this task")
    }
  }

  const fetchComments = async () => {
    try {
      const res = await fetch(`/api/teams/tasks/${id}/comments`)
      const data = await res.json()
      if (data.comments) setComments(data.comments)
    } catch {}
  }

  const handlePostComment = async () => {
    if (!newComment.trim()) return
    try {
      const res = await fetch(`/api/teams/tasks/${id}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: newComment })
      })
      if (res.ok) {
        setNewComment("")
        fetchComments()
      }
    } catch {}
  }

  const handleSubmitMission = async () => {
    if (!assignment) return
    try {
      setSubmitting(true)
      const res = await fetch(`/api/teams/tasks/assignment/${assignment.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "submit",
          memberDocumentName: memberDocName || undefined,
          memberDocumentUrl: memberDocUrl || undefined
        })
      })

      if (res.ok) {
        toast.success("Submitted. Waiting for review.")
        fetchTask()
      } else {
        toast.error("Submission Failed")
      }
    } catch {
      toast.error("Something went wrong. Try again.")
    } finally {
      setSubmitting(false)
    }
  }

  const priorityStyle = (p: string) => {
    switch (p) {
        case "URGENT": return "bg-red-500 shadow-[0_0_10px_rgba(239,68,68,0.4)] text-white border-red-500"
        case "HIGH": return "bg-orange-500 text-white border-orange-500"
        case "MEDIUM": return "bg-tile text-jasmine border-tile"
        default: return "bg-white/10 text-white border-white/5"
    }
  }

  if (loading || !task) {
    return (
      <MemberLayout>
        <div className="flex h-[50vh] items-center justify-center">
          <div className="h-10 w-10 animate-spin rounded-full border-2 border-jasmine/15 border-t-pomegranate" />
        </div>
      </MemberLayout>
    )
  }

  return (
    <MemberLayout>
      <div className="relative z-10 mx-auto max-w-6xl space-y-8 pb-12">
        <div>
          <Button asChild variant="ghost" className="-ml-4 mb-4 text-jasmine/45 hover:text-jasmine">
            <Link href="/dashboard/member/tasks">
              <ArrowLeft className="mr-2 h-4 w-4" /> Back to tasks
            </Link>
          </Button>
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
            <h1
              className="text-3xl font-semibold tracking-tight text-jasmine sm:text-4xl"
              style={{ fontFamily: "Fraunces, serif" }}
            >
              {task.title}
            </h1>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <Badge className={`border-none px-2.5 py-1 text-xs font-medium ${priorityStyle(task.priority)}`}>
                {task.priority === "URGENT" ? "Urgent" : task.priority.toLowerCase()}
              </Badge>
              <Badge className="border-jasmine/10 bg-jasmine/[0.04] px-2.5 py-1 text-xs font-medium text-jasmine/55">
                {task.team.name}
              </Badge>
              {assignment ? (
                <Badge
                  className={`border-none px-2.5 py-1 text-xs font-medium ${
                    assignment.status === "SUBMITTED"
                      ? "bg-saffron/20 text-[#f0c56a]"
                      : assignment.status === "APPROVED" || assignment.status === "COMPLETED"
                        ? "bg-tile/25 text-[#9fd4cf]"
                        : "bg-pomegranate/20 text-[#f0a0a8]"
                  }`}
                >
                  {assignment.status === "SUBMITTED"
                    ? "Sent"
                    : assignment.status === "APPROVED" || assignment.status === "COMPLETED"
                      ? "Done"
                      : assignment.status}
                </Badge>
              ) : null}
            </div>
          </motion.div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
           {/* Main Data Feed */}
           <div className="lg:col-span-8 space-y-8">
              
              <div className="space-y-8 rounded-2xl border border-jasmine/10 bg-jasmine/[0.03] p-6 sm:p-8">
                 <div>
                    <h3 className="mb-4 text-lg font-semibold text-jasmine">What to do</h3>
                    <div className="rounded-2xl border border-jasmine/10 bg-jasmine/[0.02] p-5">
                      <p className="relative z-10 whitespace-pre-wrap text-sm leading-relaxed text-jasmine/70">
                        {task.description || "No description yet."}
                      </p>
                    </div>
                 </div>

                 {/* Submission Station */}
                 {assignment && assignment.status !== "APPROVED" && assignment.status !== "COMPLETED" && (
                    <div className="pt-10 border-t border-white/5 space-y-6">
                       <h3 className="flex items-center gap-2 text-base font-semibold text-jasmine">
                          <UploadCloud className="h-5 w-5 text-tile" />
                          Submit your work
                       </h3>
                       
                       <div className="group">
                          <p className="mb-3 text-sm text-jasmine/45">Upload your file</p>
                          <div className="relative overflow-hidden bg-emerald-500/5 border border-emerald-500/20 rounded-2xl p-4 flex flex-col md:flex-row items-center justify-between hover:bg-emerald-500/10 transition-all">
                            <input
                              type="file"
                              disabled={assignment.status === "SUBMITTED"}
                              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed"
                              onChange={(e) => {
                                const file = e.target.files?.[0];
                                if (file) {
                                  const reader = new FileReader();
                                  reader.onloadend = () => {
                                      setMemberDocName(file.name);
                                      setMemberDocUrl(reader.result as string);
                                  };
                                  reader.readAsDataURL(file);
                                }
                              }}
                            />
                            <div className="flex items-center gap-3 w-full">
                              <div className="p-2.5 rounded-xl bg-emerald-500/20 text-emerald-400">
                                 {memberDocName || assignment.memberDocumentName ? <CheckCircle2 className="w-4 h-4" /> : <Paperclip className="w-4 h-4" />}
                              </div>
                              <div>
                                 <p className="text-xs font-bold text-white tracking-widest uppercase">
                                   {memberDocName || assignment.memberDocumentName || "Attach Document File"}
                                 </p>
                                 <p className="text-[10px] text-white/40 tracking-widest uppercase mt-0.5">
                                   {memberDocName || assignment.memberDocumentName ? "File attached" : "Required to finish this task"}
                                 </p>
                              </div>
                            </div>
                          </div>
                       </div>
                       
                       <Button 
                         disabled={submitting || assignment.status === "SUBMITTED"}
                         onClick={handleSubmitMission}
                         className="w-full h-14 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl shadow-xl shadow-emerald-500/20 border-emerald-400/50 uppercase font-black tracking-widest text-[10px] transition-all disabled:opacity-50"
                       >
                         {submitting ? "Sending..." : assignment.status === "SUBMITTED" ? "Awaiting HR review" : "Submit work"}
                       </Button>
                    </div>
                 )}
              </div>

              {/* Tactical Communications (Chat) */}
              <motion.div className="flex h-[500px] flex-col rounded-2xl border border-jasmine/10 bg-jasmine/[0.03] p-6 lg:p-8">
                 <div className="mb-6 flex items-center gap-3">
                    <MessageSquare className="h-5 w-5 text-tile" />
                    <h3 className="text-lg font-semibold text-jasmine">Messages</h3>
                 </div>
                 <div className="custom-scrollbar flex-1 space-y-4 overflow-y-auto pr-2">
                    {comments.length === 0 ? (
                       <p className="mt-16 text-center text-sm text-jasmine/35">No messages yet.</p>
                    ) : (
                       comments.map(c => (
                          <div key={c.id} className={`flex ${c.user.name === session?.user?.name ? 'justify-end' : 'justify-start'}`}>
                             <div className={`max-w-[80%] rounded-2xl border p-4 ${
                               c.user.name === session?.user?.name ? 'rounded-tr-none border-tile/25 bg-tile/15 text-jasmine' : 'rounded-tl-none border-jasmine/10 bg-jasmine/[0.04] text-jasmine/90'
                             }`}>
                                <div className="mb-2 flex items-center gap-2">
                                   <span className="text-xs font-medium text-jasmine/50">{c.user.name}</span>
                                   <span className="text-[10px] text-jasmine/30">{new Date(c.createdAt).toLocaleTimeString()}</span>
                                </div>
                                <p className="text-sm leading-relaxed">{c.content}</p>
                             </div>
                          </div>
                       ))
                    )}
                    <div ref={messagesEndRef} />
                 </div>
                 <div className="mt-6 flex flex-col gap-3 border-t border-jasmine/10 pt-6 sm:flex-row">
                    <Input 
                       value={newComment}
                       onChange={e => setNewComment(e.target.value)}
                       onKeyDown={e => e.key === 'Enter' && handlePostComment()}
                       placeholder="Message the club lead..."
                       className="h-12 flex-1 rounded-xl border-jasmine/10 bg-jasmine/[0.03] px-4 text-sm text-jasmine transition-all focus:border-tile/40"
                    />
                    <Button onClick={handlePostComment} className="flex h-12 w-full shrink-0 items-center justify-center rounded-xl bg-pomegranate hover:bg-pomegranate/90 sm:w-12 disabled:opacity-50">
                       <Send className="h-5 w-5 text-jasmine" />
                    </Button>
                 </div>
              </motion.div>
           </div>

           {/* Metrics Sidebar */}
           <div className="lg:col-span-4 space-y-6">
              <div className="bg-white/[0.02] border border-white/[0.08] backdrop-blur-xl rounded-[2.5rem] p-8 space-y-8 sticky top-12">
                 
                 {/* HR Document */}
                 {task.hrDocumentUrl && (
                    <div className="space-y-4">
                       <h4 className="flex items-center gap-2 text-sm font-semibold text-jasmine/50"><Shield className="h-4 w-4 text-saffron"/> Files from bureau</h4>
                       <a href={task.hrDocumentUrl} download={task.hrDocumentName} className="group flex cursor-pointer flex-col gap-3 rounded-2xl border border-saffron/20 bg-saffron/10 p-4 transition-all hover:bg-saffron/15">
                          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-saffron/20 text-saffron transition-transform group-hover:scale-110">
                             <Briefcase className="w-5 h-5" />
                          </div>
                          <div>
                            <p className="truncate text-xs font-semibold text-jasmine">{task.hrDocumentName}</p>
                            <p className="mt-1 text-xs text-jasmine/45">Download</p>
                          </div>
                       </a>
                    </div>
                 )}

                 <div className="space-y-4">
                    <h4 className="text-[10px] font-black text-white/20 uppercase tracking-[0.3em]">Due date</h4>
                    <div className="p-4 rounded-xl bg-white/[0.02] border border-white/5 flex items-center gap-4">
                       <Calendar className="w-5 h-5 text-white/40" />
                       <div>
                          <p className="text-[9px] text-white/20 font-black tracking-widest uppercase">Due</p>
                          <p className="text-xs font-bold text-white uppercase tracking-widest">{task.dueDate ? format(new Date(task.dueDate), "MMM dd, yyyy") : "Not set"}</p>
                       </div>
                    </div>
                 </div>

                 {assignment?.approvalComment && (
                    <div className="space-y-4 pt-6 border-t border-white/5">
                       <h4 className="text-[10px] font-black text-white/20 uppercase tracking-[0.3em] text-red-500/40">Feedback from club lead</h4>
                       <div className="p-4 rounded-xl bg-red-500/5 border border-red-500/20 flex items-start gap-4">
                          <AlertCircle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
                          <p className="text-xs text-red-400/80 font-medium italic">"{assignment.approvalComment}"</p>
                       </div>
                    </div>
                 )}

              </div>
           </div>
        </div>
      </div>
    </MemberLayout>
  )
}
