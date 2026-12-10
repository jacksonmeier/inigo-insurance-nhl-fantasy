import { describe, expect, it } from 'vitest'
import { dayByTeam, dayPath, isDay } from './day.ts'
import type { DayLine } from './types.ts'

const line = (player_id: number, full_name: string, credited_team_id: string, points: number): DayLine => ({
  game_id: 2026020400,
  player_id,
  game_date: '2026-12-09',
  start_time_utc: '2026-12-10T00:00:00Z',
  game_state: 'OFF',
  home_team: 'TOR',
  away_team: 'MTL',
  home_score: 4,
  away_score: 2,
  nhl_team: 'TOR',
  opponent: 'MTL',
  is_home: true,
  goals: 0,
  assists: 0,
  power_play_points: 0,
  shorthanded_points: 0,
  shots: 0,
  hits: 0,
  blocked_shots: 0,
  decision: null,
  saves: 0,
  goals_against: 0,
  shutout: false,
  toi: null,
  points,
  breakdown: {},
  credited_team_id,
  full_name,
  position: 'C',
  position_group: 'F',
  sweater_number: null,
  headshot_url: null,
})

describe('a day by team', () => {
  const lines = [
    line(1, 'Cole Caufield', 'b', 3.1),
    line(2, 'Auston Matthews', 'a', 6),
    line(3, 'Mitch Marner', 'a', 0.4),
    line(4, 'Nick Suzuki', 'b', 3.3),
    line(5, 'William Nylander', 'a', 0),
    line(6, 'Someone Unknown', 'gone', 9),
  ]

  it('ranks teams by points, best players first, and keeps teams nobody played for', () => {
    const teams = dayByTeam(lines, ['a', 'b', 'c'])
    expect(teams.map((t) => [t.teamId, t.total])).toEqual([['a', 6.4], ['b', 6.4], ['c', 0]])
    expect(teams[0].lines.map((l) => l.full_name)).toEqual(['Auston Matthews', 'Mitch Marner', 'William Nylander'])
    expect(teams[1].lines.map((l) => l.full_name)).toEqual(['Nick Suzuki', 'Cole Caufield'])
    expect(teams[2].lines).toEqual([])
  })

  it('keeps the given order for a tie and leaves out teams not in the league', () => {
    const teams = dayByTeam(lines, ['b', 'a'])
    expect(teams.map((t) => t.teamId)).toEqual(['b', 'a'])
    expect(teams.flatMap((t) => t.lines).some((l) => l.credited_team_id === 'gone')).toBe(false)
  })

  it('adds points without floating-point crumbs', () => {
    const [team] = dayByTeam([line(1, 'A', 'a', 0.1), line(2, 'B', 'a', 0.2)], ['a'])
    expect(team.total).toBe(0.3)
  })
})

describe('day links', () => {
  it('accept only real dates', () => {
    expect(isDay('2026-12-09')).toBe(true)
    expect(isDay('2026-02-30')).toBe(false)
    expect(isDay('2026-12-9')).toBe(false)
    expect(isDay('yesterday')).toBe(false)
    expect(isDay(undefined)).toBe(false)
  })

  it('send today to Tonight and earlier days to their own page', () => {
    expect(dayPath('2026-12-10', '2026-12-10')).toBe('/tonight')
    expect(dayPath('2026-12-09', '2026-12-10')).toBe('/day/2026-12-09')
  })
})
