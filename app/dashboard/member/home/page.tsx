import { redirect } from "next/navigation"

export default function MemberHomeRedirect() {
  redirect("/dashboard/member")
}
