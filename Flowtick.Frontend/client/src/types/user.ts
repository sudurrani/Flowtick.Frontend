export interface CurrentUser {
  id: number
  name: string
  email: string
  /** Job title shown under the name in the user menu. */
  title: string
}

export interface UserStats {
  myTasks: number
  inReview: number
  overdue: number
}

export interface AppNotification {
  id: number
  title: string
  detail: string
  time: string
  unread: boolean
}
