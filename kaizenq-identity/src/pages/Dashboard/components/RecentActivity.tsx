import React from 'react'
import type { UserActivity } from '../../../services/activityService.ts'

export const RecentActivity: React.FC<{ activities: UserActivity[] }> = ({ activities }) => (
  <section className="rounded-2xl bg-white p-5 ring-1 ring-[#E2E8F0]">
    <h2 className="text-base font-bold tracking-tight">Recent activity</h2>
    <ul className="mt-4 divide-y divide-[#E8EEF8]">
      {activities.slice(0, 5).map((item) => (
        <li key={item.id} className="py-3 flex items-baseline justify-between gap-4">
          <div className="min-w-0">
            <p className="text-sm font-medium">{item.title}</p>
            <p className="text-sm text-[#475569] break-words">{item.description}</p>
          </div>
          <span className="shrink-0 text-sm text-[#64748B]">{item.timestamp}</span>
        </li>
      ))}
    </ul>
  </section>
)

export default RecentActivity
