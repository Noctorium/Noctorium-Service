"use client"

import { useEffect, useState } from "react"
import { Avatar, type Person } from "./person"

/** Finds people as the name is typed, a moment after the typing stops. */
export default function Search() {
  const [q, setQ] = useState("")
  const [found, setFound] = useState<Person[] | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (q.trim().length < 2) return setFound(null)
    let live = true
    const wait = setTimeout(() => {
      fetch(`/api/people?q=${encodeURIComponent(q)}`)
        .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
        .then((body: { people: Person[] }) => {
          if (!live) return
          setError(null)
          setFound(body.people)
        })
        .catch(() => live && setError("People could not be searched. Try again in a moment."))
    }, 250)
    return () => {
      live = false
      clearTimeout(wait)
    }
  }, [q])

  return (
    <>
      <input type="search" placeholder="Username or name" value={q} onChange={(e) => setQ(e.target.value)} autoFocus />
      {error && <div className="error">{error}</div>}
      {found?.length === 0 && <div className="empty" style={{ marginTop: 14 }}>Nobody by that name.</div>}
      {found && found.length > 0 && (
        <table style={{ marginTop: 14 }}>
          <tbody>
            {found.map((p) => (
              <tr key={p.username}>
                <td style={{ width: 52 }}><Avatar person={p} size={38} /></td>
                <td>
                  <a href={`/people/${p.username}`}>{p.name}</a>
                  <div className="muted small">@{p.username}{p.private ? " · private" : ""}{p.friends ? " · friends" : ""}</div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </>
  )
}
