// Asking the NHL's stats API for last season's totals. Nothing here touches
// the network.

import { describe, expect, it } from 'vitest'
import { getGoalieSeasons, getSkaterSeasons } from '../functions/_shared/nhl.ts'

// Answers like the stats API: at most 100 rows a request, picked by start.
function statsApi(rowCount: number) {
  const rows = Array.from({ length: rowCount }, (_, i) => ({ playerId: 8_470_000 + i }))
  const requests: URL[] = []
  const fakeFetch = (async (input: Parameters<typeof fetch>[0]) => {
    const url = new URL(String(input))
    requests.push(url)
    const start = Number(url.searchParams.get('start'))
    const limit = Number(url.searchParams.get('limit'))
    if (!(limit >= 1 && limit <= 100)) return Response.json({ message: 'Unsupported request (PAGINATION)' }, { status: 400 })
    return Response.json({ data: rows.slice(start, start + limit), total: rows.length })
  }) as typeof fetch
  return { rows, requests, http: { fetch: fakeFetch, retries: 0 } }
}

describe('season totals', () => {
  it('come in pages of 100 until every row has arrived', async () => {
    const api = statsApi(250)
    const seasons = await getSkaterSeasons(20252026, 2, api.http)

    expect(seasons.map((row) => row.playerId)).toEqual(api.rows.map((row) => row.playerId))
    expect(api.requests.map((url) => url.searchParams.get('start'))).toEqual(['0', '100', '200'])
  })

  it('are asked for in the shape the stats API accepts', async () => {
    const api = statsApi(98)
    await getGoalieSeasons(20252026, 2, api.http)

    expect(api.requests).toHaveLength(1)
    const [url] = api.requests
    expect(url.pathname).toBe('/stats/rest/en/goalie/summary')
    expect(Object.fromEntries(url.searchParams)).toEqual({
      isAggregate: 'false',
      isGame: 'false',
      sort: '[{"property":"playerId","direction":"ASC"}]',
      start: '0',
      limit: '100',
      cayenneExp: 'gameTypeId=2 and seasonId<=20252026 and seasonId>=20252026',
    })
  })

  it('stop after an exactly full last page', async () => {
    const api = statsApi(200)
    expect(await getSkaterSeasons(20252026, 2, api.http)).toHaveLength(200)
    expect(api.requests).toHaveLength(2)
  })
})
