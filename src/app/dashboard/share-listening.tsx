"use client"

import { useEffect, useState } from "react"

/** "Share what I'm playing": whether the profile shows it, to whoever may see the profile. On unless turned off. */
export default function ShareListening() {
  const [on, setOn] = useState<boolean | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetch("/api/share-listening")
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((body: { you: { shareListening: boolean } }) => setOn(body.you.shareListening))
      .catch(() => setError("Whether you share what you play could not be loaded."))
  }, [])

  const change = (next: boolean) => {
    setOn(next)
    fetch("/api/share-listening", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ shareListening: next }) })
      .then((r) => (r.ok ? setError(null) : Promise.reject(new Error(String(r.status)))))
      .catch(() => {
        setOn(!next)
        setError("That could not be saved. Try again in a moment.")
      })
  }

  return (
    <div className="notice">
      <label className="row" style={{ justifyContent: "flex-start", cursor: "pointer" }}>
        <input type="checkbox" style={{ width: "auto", margin: 0 }} checked={on ?? false} disabled={on === null} onChange={(e) => change(e.target.checked)} />
        <span>
          Share what I&apos;m playing
          <div className="muted small">On your profile, for whoever can see it: everybody, or only your friends when it is private.</div>
        </span>
      </label>
      {error && <div className="error">{error}</div>}
    </div>
  )
}
