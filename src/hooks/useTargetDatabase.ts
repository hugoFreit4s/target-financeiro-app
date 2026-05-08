import { numberToCurrency } from '@/utils/format'
import { useSQLiteContext } from 'expo-sqlite'
import { useCallback } from 'react'

export type TargetListRow = {
  id: number
  name: string
  goal: number
  accumulated: number
}

export type TargetDetail = {
  id: number
  name: string
  amount: number
  accumulated: number
  percentage: number
}

const listSql = `
SELECT id, name, goal, accumulated, updated_at
FROM (
  SELECT
    t.id AS id,
    t.name AS name,
    t.amount AS goal,
    COALESCE(SUM(tr.amount), 0) AS accumulated,
    t.updated_at AS updated_at
  FROM targets t
  LEFT JOIN transactions tr ON tr.target_id = t.id
  GROUP BY t.id
)
ORDER BY
  CASE WHEN goal > 0 THEN (1.0 * accumulated / goal) ELSE 0 END DESC,
  updated_at DESC
`

export function useTargetDatabase() {
  const db = useSQLiteContext()

  const list = useCallback(async () => {
    const rows = await db.getAllAsync<TargetListRow>(listSql)
    return rows.map((row) => ({
      id: String(row.id),
      name: row.name,
      percentage: `${row.goal > 0 ? Math.min(100, Math.round((row.accumulated / row.goal) * 100)) : 0}%`,
      current: numberToCurrency(row.accumulated),
      target: numberToCurrency(row.goal),
    }))
  }, [db])

  const create = useCallback(
    async (input: { name: string; amount: number }) => {
      await db.runAsync(
        'INSERT INTO targets (name, amount) VALUES ($name, $amount)',
        { $name: input.name, $amount: input.amount },
      )
    },
    [db],
  )

  const update = useCallback(
    async (input: { id: number; name: string; amount: number }) => {
      await db.runAsync(
        'UPDATE targets SET name=$name, amount=$amount, updated_at=CURRENT_TIMESTAMP WHERE id=$id',
        { $id: input.id, $name: input.name, $amount: input.amount },
      )
    },
    [db],
  )

  const show = useCallback(
    async (id: number): Promise<TargetDetail | null> => {
      const row = await db.getFirstAsync<{
        id: number
        name: string
        amount: number
        accumulated: number
      }>(
        `SELECT t.id, t.name, t.amount, COALESCE(SUM(tr.amount), 0) AS accumulated
         FROM targets t
         LEFT JOIN transactions tr ON tr.target_id = t.id
         WHERE t.id = $id
         GROUP BY t.id`,
        { $id: id },
      )
      if (!row) return null
      const pct = row.amount > 0 ? (row.accumulated / row.amount) * 100 : 0
      return {
        id: row.id,
        name: row.name,
        amount: row.amount,
        accumulated: row.accumulated,
        percentage: pct,
      }
    },
    [db],
  )

  const remove = useCallback(
    async (id: number) => {
      await db.runAsync('DELETE FROM targets WHERE id=$id', { $id: id })
    },
    [db],
  )

  return { list, create, update, show, remove }
}
