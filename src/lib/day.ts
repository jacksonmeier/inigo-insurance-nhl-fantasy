// One day of the season, team by team: who played, what each player scored,
// and which fantasy team his points went to.

import { addDays } from './history.ts'
import type { DayLine } from './types.ts'

export type DayTeam = {
  teamId: string
  /** Points from that day's games. Commissioner adjustments aren't included. */
  total: number
  /** Best first. */
  lines: DayLine[]
}

const round = (n: number) => Math.round(n * 100) / 100

/**
 * Every team, most points first, with the players whose points it got. Teams
 * that tie keep the order they were given in. A line credited to a team that
 * isn't listed is left out.
 */
export function dayByTeam(lines: readonly DayLine[], teamIds: readonly string[]): DayTeam[] {
  const teams = new Map<string, DayTeam>(teamIds.map((id) => [id, { teamId: id, total: 0, lines: [] }]))
  for (const line of lines) {
    const team = teams.get(line.credited_team_id)
    if (!team) continue
    team.lines.push(line)
    team.total = round(team.total + Number(line.points))
  }
  for (const team of teams.values()) {
    team.lines.sort((a, b) => Number(b.points) - Number(a.points) || a.full_name.localeCompare(b.full_name))
  }
  return [...teams.values()].sort((a, b) => b.total - a.total)
}

/** Whether text is a real calendar day written YYYY-MM-DD. */
export const isDay = (text: string | undefined): text is string =>
  text !== undefined && /^\d{4}-\d{2}-\d{2}$/.test(text) && addDays(text, 0) === text

/** Where a day's points are shown: Tonight for today, the day's own page before that. */
export const dayPath = (day: string, today: string) => (day >= today ? '/tonight' : `/day/${day}`)
