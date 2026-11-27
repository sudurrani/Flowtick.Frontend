export interface CurrentUser {
  id: number
  name: string
  email: string
  /** Job title shown under the name in the user menu ('' when unknown: the API has no title). */
  title: string
  /** Avatar colour from the profile (a hex colour or a CSS gradient). */
  colorCode?: string
}

