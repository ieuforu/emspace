import { addDays, localToday } from '../ui/calendar'
export type Project = { id: string; name: string; owner: string; due: string; progress: number }
export const people = ['Maya Chen', 'Theo Kim', 'Alex Rivera', 'Zoe Park'].map((label) => ({
  value: label,
  label,
}))
export function status(project: Project) {
  return project.progress === 100 ? 'Complete' : project.progress ? 'In progress' : 'Planned'
}
const storageKey = 'solid-ui.projects.v1'
function valid(row: Project) {
  return (
    row &&
    typeof row.id === 'string' &&
    typeof row.name === 'string' &&
    typeof row.owner === 'string' &&
    typeof row.due === 'string' &&
    (!row.due || (/^\d{4}-\d\d-\d\d$/.test(row.due) && Number.isFinite(Date.parse(row.due)))) &&
    Number.isFinite(row.progress)
  )
}
export function loadProjects(): Project[] {
  try {
    const stored = JSON.parse(localStorage.getItem(storageKey) ?? 'null')
    if (Array.isArray(stored) && stored.every(valid)) return stored
  } catch {
    /* Storage may be blocked in a private window. */
  }
  const today = localToday()
  return [
    {
      id: '1',
      name: 'Design system',
      owner: people[0].label,
      due: addDays(today, 3),
      progress: 75,
    },
    {
      id: '2',
      name: 'Mobile onboarding',
      owner: people[1].label,
      due: addDays(today, 6),
      progress: 45,
    },
    {
      id: '3',
      name: 'Launch campaign',
      owner: people[2].label,
      due: addDays(today, 12),
      progress: 0,
    },
    {
      id: '4',
      name: 'Customer research',
      owner: people[3].label,
      due: addDays(today, -2),
      progress: 100,
    },
    {
      id: '5',
      name: 'Developer portal',
      owner: people[1].label,
      due: addDays(today, 14),
      progress: 30,
    },
    {
      id: '6',
      name: 'Brand guidelines',
      owner: people[0].label,
      due: addDays(today, -7),
      progress: 100,
    },
  ]
}
export function persistProjects(rows: Project[]) {
  try {
    localStorage.setItem(storageKey, JSON.stringify(rows))
    return true
  } catch {
    return false
  }
}
