import { cookies } from "next/headers"
import { redirect } from "next/navigation"
import { SESSION_COOKIE, readToken } from "@/lib/session"
import Brand from "../brand"
import Search from "./search"

export const dynamic = "force-dynamic"

export default async function People() {
  if (!(await readToken((await cookies()).get(SESSION_COOKIE)?.value))) redirect("https://account.noctorium.xyz/login")
  return (
    <main className="wrap">
      <div className="row">
        <Brand />
        <a href="/dashboard">Your statistics</a>
      </div>
      <h1>People</h1>
      <p className="lede">Find somebody by their username or name, and see what they are listening to.</p>
      <Search />
    </main>
  )
}
