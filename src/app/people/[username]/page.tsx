import { cookies } from "next/headers"
import { redirect } from "next/navigation"
import { SESSION_COOKIE, readToken } from "@/lib/session"
import Brand from "../../brand"
import PersonPage from "../person"

export const dynamic = "force-dynamic"

export default async function Person({ params }: { params: Promise<{ username: string }> }) {
  if (!(await readToken((await cookies()).get(SESSION_COOKIE)?.value))) redirect("https://account.noctorium.xyz/login")
  return (
    <main className="wrap">
      <div className="row">
        <Brand />
        <a href="/people">Find people</a>
      </div>
      <PersonPage username={(await params).username} />
    </main>
  )
}
