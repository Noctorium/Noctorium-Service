import { cookies } from "next/headers"
import { askAccount, tokenOf } from "@/lib/people"
import { SESSION_COOKIE } from "@/lib/session"
import { jsonError, readJson } from "@/lib/validate"

export const runtime = "nodejs"

/** Whether the listener's profile shows what they play: `{"you": {"shareListening": ...}}`, from the account server. */
export async function GET(request: Request) {
  const token = tokenOf(request, (await cookies()).get(SESSION_COOKIE)?.value)
  if (!token) return jsonError("Not signed in.", 401)
  return askAccount(token, "/api/people")
}

/** `{"shareListening": true | false}`. */
export async function POST(request: Request) {
  const token = tokenOf(request, (await cookies()).get(SESSION_COOKIE)?.value)
  if (!token) return jsonError("Not signed in.", 401)
  // A form on another site can send this site's cookie but not this type.
  if (!request.headers.get("content-type")?.startsWith("application/json")) return jsonError("Send a JSON body.", 415)
  const body = await readJson(request)
  if (typeof body?.shareListening !== "boolean") return jsonError("Share what you play, or not?", 400)
  return askAccount(token, "/api/account/profile", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ action: "share-listening", shareListening: body.shareListening }),
  })
}
