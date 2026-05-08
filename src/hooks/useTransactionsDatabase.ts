import { useSQLiteContext } from 'expo-sqlite'
import { useCallback } from 'react'

export type TransactionRow = {
  id: number
  target_id: number
  amount: number
  observation: string | null
  created_at: string
}

export type GlobalSummary = {
  totalIn: number
  totalOut: number
}

export function useTransactionsDatabase() {
  const db = useSQLiteContext()

  const create = useCallback(
    async (input: {
      target_id: number
      amount: number
      observation: string
    }) => {
      await db.runAsync(
        'INSERT INTO transactions (target_id, amount, observation) VALUES ($target_id, $amount, $observation)',
        {
          $target_id: input.target_id,
          $amount: input.amount,
          $observation: input.observation.trim() || null,
        },
      )
    },
    [db],
  )

  const listByTargetId = useCallback(
    async (targetId: number) => {
      return await db.getAllAsync<TransactionRow>(
        'SELECT * FROM transactions WHERE target_id = $target_id ORDER BY created_at DESC',
        { $target_id: targetId },
      )
    },
    [db],
  )

  const remove = useCallback(
    async (id: number) => {
      await db.runAsync('DELETE FROM transactions WHERE id=$id', { $id: id })
    },
    [db],
  )

  const fetchGlobalSummary = useCallback(async (): Promise<GlobalSummary> => {
    const row = await db.getFirstAsync<{
      total_in: number
      total_out: number
    }>(
      `SELECT
        COALESCE(SUM(CASE WHEN amount > 0 THEN amount ELSE 0 END), 0) AS total_in,
        COALESCE(SUM(CASE WHEN amount < 0 THEN amount ELSE 0 END), 0) AS total_out
      FROM transactions`,
    )
    return {
      totalIn: row?.total_in ?? 0,
      totalOut: row?.total_out ?? 0,
    }
  }, [db])

  return { create, listByTargetId, remove, fetchGlobalSummary }
}
