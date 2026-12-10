// Every day of the season so far, side by side, ending with tonight. Swipe
// back through it and tap a day to see who scored.

import { useLayoutEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { dayPath } from '../lib/day.ts'
import { formatGameDate, formatWeekday } from '../lib/format.ts'

type Props = {
  /** Days with points, in order. Days from today on are left out: today is the last chip. */
  days: readonly string[]
  /** The day on screen. */
  selected: string
  today: string
}

export default function DayStrip({ days, selected, today }: Props) {
  const strip = useRef<HTMLElement>(null)
  const past = days.filter((day) => day < today)

  // Bring the day on screen into the middle of the strip, without moving the page.
  useLayoutEffect(() => {
    const element = strip.current
    const chip = element?.querySelector<HTMLElement>('[aria-current="page"]')
    if (element && chip) element.scrollLeft = chip.offsetLeft - (element.clientWidth - chip.offsetWidth) / 2
  }, [selected, past.length])

  if (past.length === 0) return null

  return (
    <nav ref={strip} className="day-strip" aria-label="Days of the season">
      {[...past, today].map((day) => (
        <Link
          key={day}
          to={dayPath(day, today)}
          className="day-chip"
          aria-current={day === selected ? 'page' : undefined}
        >
          <span>{formatWeekday(day)}</span>
          <b>{day === today ? 'Tonight' : formatGameDate(day)}</b>
        </Link>
      ))}
    </nav>
  )
}
