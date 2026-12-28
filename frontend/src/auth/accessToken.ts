type AccessTokenGetter = () => Promise<string>

let accessTokenGetter: AccessTokenGetter | null = null

export function setAccessTokenGetter(getter: AccessTokenGetter | null): void {
  accessTokenGetter = getter
}

export async function getAccessToken(): Promise<string | null> {
  if (!accessTokenGetter) {
    return null
  }
  return accessTokenGetter()
}
