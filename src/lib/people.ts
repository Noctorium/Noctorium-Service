/**
 * People, on the stats site: found and shown by asking the account server with the listener's own session, so who may
 * see what -- public, friends only, or not shared at all -- is decided in one place, the account server's.
 */

export const accountUrl = () => process.env.ACCOUNT_URL ?? "https://account.noctorium.xyz"

/** The account server's address for a profile, or null for a name that cannot be a username. */
export function profilePath(username: string): string | null {
  const name = username.trim().replace(/^@/, "").toLowerCase()
  return /^[a-z0-9_.]{3,20}$/.test(name) ? `/api/people/${name}` : null
}

export const searchPath = (q: string) => `/api/people?q=${encodeURIComponent(q.slice(0, 40))}`

/** The session's token: an app's bearer header, or the cookie every noctorium.xyz site shares. */
export function tokenOf(request: Request, cookie: string | undefined): string | null {
  const header = request.headers.get("authorization")
  if (header?.toLowerCase().startsWith("bearer ")) return header.slice(7).trim() || null
  return cookie || null
}

/** Asks the account server as the listener, and answers with what it said, status and all. */
export async function askAccount(token: string, path: string, init: RequestInit = {}, fetcher: typeof fetch = fetch): Promise<Response> {
  try {
    const reply = await fetcher(`${accountUrl()}${path}`, {
      ...init,
      cache: "no-store",
      headers: { ...(init.headers as Record<string, string>), authorization: `Bearer ${token}` },
    })
    return new Response(await reply.text(), { status: reply.status, headers: { "content-type": "application/json" } })
  } catch {
    return Response.json({ error: "The account server could not be reached." }, { status: 502 })
  }
}
