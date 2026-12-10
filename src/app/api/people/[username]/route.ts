import { cookies } from "next/headers"
import { askAccount, profilePath, tokenOf } from "@/lib/people"
import { SESSION_COOKIE } from "@/lib/session"
import { jsonError } from "@/lib/validate"

export const runtime = "nodejs"

type Context = { params: Promise<{ username: string }> }

/** Somebody's profile, with what they play now and played last where the asker may see it. */
export async function GET(request: Request, { params }: Context) {
  const token = tokenOf(request, (await cookies()).get(SESSION_COOKIE)?.value)
  if (!token) return jsonError("Not signed in.", 401)
  const path = profilePath((await params).username)
  return path ? askAccount(token, path) : jsonError("There is nobody with that username.", 404)
}
