"use client"

import { useEffect, useState } from "react"

/** As the account server sends them: see its src/lib/people.ts. */
export type Person = { username: string; name: string; avatarUrl: string | null; private: boolean; following: boolean; followsYou: boolean; friends: boolean }

type Profile = Person & {
  you: boolean
  visible: boolean
  followers: number | null
  followed: number | null
  nowPlaying: { title: string; artist: string; album?: string; artworkUrl?: string; url?: string } | null
  recentPlays: { title: string; artist: string; provider: string; playedAt: string }[] | null
}

export function Avatar({ person, size = 44 }: { person: Person; size?: number }) {
  return person.avatarUrl ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img className="avatar" src={person.avatarUrl} width={size} height={size} style={{ width: size, height: size }} alt="" />
  ) : (
    <span className="avatar" style={{ width: size, height: size }} aria-hidden>{(person.name.trim()[0] ?? "?").toUpperCase()}</span>
  )
}

/** Somebody's profile, asked again every 15 seconds so what they play now stays now. */
export default function PersonPage({ username }: { username: string }) {
  const [person, setPerson] = useState<Profile | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let live = true
    const load = () =>
      fetch(`/api/people/${encodeURIComponent(username)}`)
        .then(async (r) => {
          const body = await r.json().catch(() => ({}))
          if (!r.ok) throw new Error(body.error ?? "This profile could not be loaded.")
          return body as { person: Profile }
        })
        .then((body) => {
          if (!live) return
          setError(null)
          setPerson(body.person)
        })
        .catch((e: Error) => live && setError(e.message))
    load()
    const every = setInterval(load, 15_000)
    return () => {
      live = false
      clearInterval(every)
    }
  }, [username])

  if (error && !person) return <div className="error">{error}</div>
  if (!person) return <p className="muted">Loading…</p>
  const now = person.nowPlaying
  return (
    <>
      <h1 className="who">
        <Avatar person={person} />
        {person.name}
      </h1>
      <p className="lede">
        @{person.username}
        {person.private ? " · private" : ""}
        {person.friends ? " · friends" : person.followsYou ? " · follows you" : ""}
        {person.visible && person.followers !== null ? ` · ${person.followers} followers · ${person.followed} following` : ""}
      </p>

      {!person.visible ? (
        <div className="empty">This profile is private. Only their friends see what they listen to.</div>
      ) : person.recentPlays === null ? (
        <div className="empty">{person.name} keeps what they listen to to themselves.</div>
      ) : (
        <>
          <h2>Now playing</h2>
          {now ? (
            <div className="card row" style={{ justifyContent: "flex-start" }}>
              {now.artworkUrl && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={now.artworkUrl} width={72} height={72} style={{ borderRadius: 10, objectFit: "cover" }} alt="" />
              )}
              <div>
                <div style={{ fontWeight: 700, fontSize: 18 }}>{now.url ? <a href={now.url}>{now.title}</a> : now.title}</div>
                <div className="muted">{[now.artist, now.album].filter(Boolean).join(" · ")}</div>
              </div>
            </div>
          ) : (
            <div className="empty">Nothing right now.</div>
          )}

          <h2>Recently played</h2>
          {person.recentPlays.length === 0 ? (
            <div className="empty">Nothing yet.</div>
          ) : (
            <table>
              <tbody>
                {person.recentPlays.map((p) => (
                  <tr key={`${p.playedAt}-${p.title}`}>
                    <td>{p.title}<div className="muted small">{p.artist}</div></td>
                    <td className="num muted">{new Date(p.playedAt).toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </>
      )}
    </>
  )
}
