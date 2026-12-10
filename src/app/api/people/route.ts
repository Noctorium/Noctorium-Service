import { cookies } from "next/headers"
import { askAccount, searchPath, tokenOf } from "@/lib/people"
import { SESSION_COOKIE } from "@/lib/session"
import { jsonError } from "@/lib/validate"

export const runtime = "nodejs"

/** `?q=`: people by username or name, as the account server finds them. */
export async function GET(request: Request) {
  const token = tokenOf(request, (await cookies()).get(SESSION_COOKIE)?.value)
  if (!token) return jsonError("Not signed in.", 401)
  return askAccount(token, searchPath(new URL(request.url).searchParams.get("q") ?? ""))
}
