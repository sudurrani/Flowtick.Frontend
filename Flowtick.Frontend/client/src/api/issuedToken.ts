// Some gateway calls sign the person in by returning a token in the body: creating the first project at the end of
// sign-up (POST flowtick/projects) and joining from an invitation (POST flowtick/project/member/join).
// The legacy code reads `responseJSON.token.accessToken` from the top level, so these calls skip the `{ data }`
// unwrapping in http.ts; both places are checked here.
interface TokenBody {
  token?: { accessToken?: string }
  data?: { token?: { accessToken?: string } }
}

export function readIssuedToken(body: unknown, failure: string): string {
  const b = (body ?? {}) as TokenBody
  const token = b.token?.accessToken ?? b.data?.token?.accessToken
  if (typeof token !== 'string' || token.split('.').length !== 3) throw new Error(failure)
  return token
}
