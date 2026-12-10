// A day already played, team by team: every player whose points counted for
// a team, what he did, and what he scored. Today is the Tonight screen.

import { useState } from 'react'
import { Navigate, useParams } from 'react-router-dom'
import DayStrip from '../components/DayStrip.tsx'
import PlayerLine from '../components/PlayerLine.tsx'
import PlayerSheet from '../components/PlayerSheet.tsx'
import Points from '../components/Points.tsx'
import { Empty, Loaded } from '../components/ui.tsx'
import { fetchDayLines } from '../lib/api.ts'
import { dayByTeam, isDay, type DayTeam } from '../lib/day.ts'
import { formatGameDay, gameResult, points, signed, statLine } from '../lib/format.ts'
import { useLeague } from '../lib/league.tsx'
import { useLive } from '../lib/live.ts'
import { nightLabel, teamNames, useSeasonHistory } from '../lib/season.ts'
import type { TeamDay } from '../lib/types.ts'

// A stat correction or a commissioner's roster fix can change a day after the fact.
const DAY_TABLES = ['player_game_points', 'player_game_stats', 'games']

function TeamCard({ team, adjustment, won, onOpen }: {
  team: DayTeam
  adjustment: number
  won: boolean
  onOpen: (playerId: number) => void
}) {
  const league = useLeague()
  return (
    <div className="card flush">
      <div className="tonight-head">
        <span className="team-name grow">
          <span className="truncate">{league.teamName(team.teamId)}</span>
          {team.teamId === league.myTeamId && <span className="tag you">You</span>}
          {won && <span className="tag won">Won</span>}
        </span>
        <Points value={team.total} showSign tone="auto" size="big" />
      </div>
      {team.lines.length === 0 && (
        <p className="muted fine" style={{ padding: '12px 16px', margin: 0 }}>Nobody played.</p>
      )}
      {team.lines.map((line) => (
        <PlayerLine
          key={`${line.game_id}-${line.player_id}`}
          player={line}
          meta={<span>{gameResult(line)}</span>}
          detail={<span className="stat-line">{statLine(line)}</span>}
          onOpen={() => onOpen(line.player_id)}
          right={<Points value={Number(line.points)} showSign tone="auto" />}
        />
      ))}
      {adjustment !== 0 && (
        <p className="fine dim" style={{ padding: '10px 16px 12px', margin: 0 }}>
          Commissioner adjustment {signed(adjustment)} the same day. It counts in the standings, not for the night.
        </p>
      )}
    </div>
  )
}

/** One day's teams and players. Keyed by day, so a new day starts from a clean slate. */
function DayResults({ day, teamDays }: { day: string; teamDays: readonly TeamDay[] | undefined }) {
  const league = useLeague()
  const [open, setOpen] = useState<number | null>(null)
  const live = useLive(() => fetchDayLines(day), [day], DAY_TABLES)

  const adjustment = (teamId: string) =>
    Number(teamDays?.find((row) => row.day === day && row.team_id === teamId)?.adjustment_points ?? 0)

  return (
    <>
      <Loaded live={live}>
        {(lines) => {
          const teams = dayByTeam(lines, league.teams.map((team) => team.id))
          const best = teams[0]?.total ?? 0
          const winners = best > 0 ? teams.filter((team) => team.total === best).map((team) => team.teamId) : []

          if (lines.length === 0 && teams.every((team) => adjustment(team.teamId) === 0)) {
            return (
              <div className="card">
                <Empty title="No points that day">Nobody on a fantasy roster played on {formatGameDay(day)}.</Empty>
              </div>
            )
          }

          return (
            <>
              {winners.length > 0 && (
                <p className="muted" style={{ margin: '0 2px 13px' }}>
                  {teamNames(winners, league.teamName)} {winners.length > 1 ? 'tied for the most points' : 'won the night'}{' '}
                  with {points(best)}.
                </p>
              )}
              {teams.map((team) => (
                <TeamCard
                  key={team.teamId}
                  team={team}
                  adjustment={adjustment(team.teamId)}
                  won={winners.includes(team.teamId)}
                  onOpen={setOpen}
                />
              ))}
            </>
          )
        }}
      </Loaded>
      {open !== null && <PlayerSheet playerId={open} onClose={() => setOpen(null)} />}
    </>
  )
}

export default function DayPage() {
  const { day } = useParams()
  const { live, today, season } = useSeasonHistory()

  if (!isDay(day) || day >= today) return <Navigate to="/tonight" replace />

  return (
    <section>
      <h1>{nightLabel(day, today)}</h1>
      {season && <DayStrip days={season.days} selected={day} today={today} />}
      <DayResults key={day} day={day} teamDays={live.data} />
    </section>
  )
}
