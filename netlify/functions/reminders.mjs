// Scheduled: every 15 minutes, emails confirmed meetings that start within 2 hours.
// Scheduled functions only run on the published production deploy.
import { runReminders } from '../../server/lib/meetings.js'

export const config = { schedule: '*/15 * * * *' }

export default async () => {
  const sent = await runReminders()
  console.log(`[reminders] sent ${sent}`)
}
