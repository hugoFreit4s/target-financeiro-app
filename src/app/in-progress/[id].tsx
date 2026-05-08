import { Button } from '@/components/Button'
import { List } from '@/components/List'
import { Loading } from '@/components/Loading'
import { PageHeader } from '@/components/PageHeader'
import { Progress } from '@/components/Progress'
import { Transaction, type TransactionProps } from '@/components/Transaction'
import { useTargetDatabase } from '@/hooks/useTargetDatabase'
import { useTransactionsDatabase } from '@/hooks/useTransactionsDatabase'
import { numberToCurrency } from '@/utils/format'
import { TransactionTypes } from '@/utils/TransactionTypes'
import { useFocusEffect } from '@react-navigation/native'
import dayjs from 'dayjs'
import { router, useLocalSearchParams } from 'expo-router'
import { useCallback, useRef, useState } from 'react'
import { Alert, View } from 'react-native'

export default function InProgress() {
  const params = useLocalSearchParams<{ id: string }>()
  const targetId = Number(params.id)
  const targetDb = useTargetDatabase()
  const txDb = useTransactionsDatabase()
  const [transactions, setTransactions] = useState<TransactionProps[]>([])
  const [details, setDetails] = useState({
    current: numberToCurrency(0),
    target: numberToCurrency(0),
    percentage: 0,
  })
  const [title, setTitle] = useState('')
  const [isFetching, setIsFetching] = useState(true)
  const hasLoadedRef = useRef(false)
  const lastTargetIdRef = useRef(targetId)

  const fetchData = useCallback(async () => {
    if (lastTargetIdRef.current !== targetId) {
      lastTargetIdRef.current = targetId
      hasLoadedRef.current = false
    }
    if (!hasLoadedRef.current) {
      setIsFetching(true)
    }
    try {
      const d = await targetDb.show(targetId)
      if (d) {
        setTitle(d.name)
        setDetails({
          current: numberToCurrency(d.accumulated),
          target: numberToCurrency(d.amount),
          percentage: d.percentage,
        })
      }
      const rows = await txDb.listByTargetId(targetId)
      setTransactions(
        rows.map((item) => ({
          id: String(item.id),
          value: numberToCurrency(Math.abs(item.amount)),
          date: dayjs(item.created_at).format('DD/MM/YYYY [às] HH:mm'),
          description: item.observation ?? undefined,
          type:
            item.amount < 0
              ? TransactionTypes.Output
              : TransactionTypes.Input,
        })),
      )
    } finally {
      hasLoadedRef.current = true
      setIsFetching(false)
    }
  }, [targetDb, txDb, targetId])

  useFocusEffect(
    useCallback(() => {
      fetchData()
    }, [fetchData]),
  )

  function handleTransactionRemove(id: string) {
    Alert.alert('Remover', 'Deseja realmente remover?', [
      { text: 'Não', style: 'cancel' },
      {
        text: 'Sim',
        onPress: async () => {
          try {
            await txDb.remove(Number(id))
            await fetchData()
          } catch (e) {
            console.error(e)
            Alert.alert('Erro', 'Não foi possível remover.')
          }
        },
      },
    ])
  }

  if (isFetching) {
    return <Loading />
  }

  return (
    <View style={{ flex: 1, padding: 24, gap: 32 }}>
      <PageHeader
        title={title}
        rightButton={{
          icon: 'edit',
          onPress: () =>
            router.navigate({
              pathname: '/target',
              params: { id: params.id },
            }),
        }}
      />

      <Progress data={details} />

      <List
        title="Transações"
        data={transactions}
        renderItem={({ item }) => (
          <Transaction data={item} onRemove={() => handleTransactionRemove(item.id)} />
        )}
        emptyMessage="Nenhuma transação. Toque em nova transação para guardar seu primeiro dinheiro aqui."
      />

      <Button
        title="Nova transação"
        onPress={() => router.navigate(`/transaction/${params.id}`)}
      />
    </View>
  )
}
