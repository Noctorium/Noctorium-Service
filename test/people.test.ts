import assert from "node:assert/strict"
import { test } from "node:test"
import { askAccount, profilePath, searchPath, tokenOf } from "../src/lib/people.ts"

test("only a name that can be a username is asked for", () => {
  assert.equal(profilePath("@Ada_Lovelace"), "/api/people/ada_lovelace")
  assert.equal(profilePath("../auth/me"), null)
  assert.equal(profilePath("a"), null)
  assert.equal(searchPath("bo b&x"), "/api/people?q=bo%20b%26x")
})

test("an app's token comes before the cookie, and neither is none", () => {
  const app = new Request("https://stats.test/", { headers: { authorization: "Bearer abc" } })
  assert.equal(tokenOf(app, "cookie"), "abc")
  assert.equal(tokenOf(new Request("https://stats.test/"), "cookie"), "cookie")
  assert.equal(tokenOf(new Request("https://stats.test/"), undefined), null)
})

test("the account server is asked as the listener, and its answer passed on as it is", async () => {
  let asked: [string, Headers] | null = null
  const fake = (async (url: string, init: RequestInit) => {
    asked = [url, new Headers(init.headers)]
    return Response.json({ error: "Only their friends can see that." }, { status: 403 })
  }) as unknown as typeof fetch
  const reply = await askAccount("tok", "/api/people/ada", {}, fake)
  assert.equal(reply.status, 403)
  assert.deepEqual(await reply.json(), { error: "Only their friends can see that." })
  assert.equal(asked![0], "https://account.noctorium.xyz/api/people/ada")
  assert.equal(asked![1].get("authorization"), "Bearer tok")

  const down = await askAccount("tok", "/api/people", {}, (async () => { throw new Error("offline") }) as unknown as typeof fetch)
  assert.equal(down.status, 502)
})