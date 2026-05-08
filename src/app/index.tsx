import { Button } from '@/components/Button'
import { HomeHeader } from '@/components/HomeHeader'
import { List } from '@/components/List'
import { Loading } from '@/components/Loading'
import { Target, type TargetProps } from '@/components/Target'
import { useTargetDatabase } from '@/hooks/useTargetDatabase'
import { useTransactionsDatabase } from '@/hooks/useTransactionsDatabase'
import { numberToCurrency } from '@/utils/format'
import { useFocusEffect } from '@react-navigation/native'
import { router } from 'expo-router'
import { useCallback, useRef, useState } from 'react'
import { StatusBar, View } from 'react-native'

const emptySummary = {
  total: numberToCurrency(0),
  input: { label: 'Entradas', value: numberToCurrency(0) },
  output: { label: 'Saídas', value: numberToCurrency(0) },
}

export default function Index() {
  const targetDb = useTargetDatabase()
  const txDb = useTransactionsDatabase()
  const [targets, setTargets] = useState<TargetProps[]>([])
  const [summary, setSummary] = useState(emptySummary)
  const [loading, setLoading] = useState(true)
  const hasLoadedRef = useRef(false)

  const load = useCallback(async () => {
    if (!hasLoadedRef.current) {
      setLoading(true)
    }
    try {
      const [listRows, totals] = await Promise.all([
        targetDb.list(),
        txDb.fetchGlobalSummary(),
      ])
      setTargets(listRows)
      const net = totals.totalIn + totals.totalOut
      setSummary({
        total: numberToCurrency(net),
        input: { label: 'Entradas', value: numberToCurrency(totals.totalIn) },
        output: { label: 'Saídas', value: numberToCurrency(totals.totalOut) },
      })
    } finally {
      hasLoadedRef.current = true
      setLoading(false)
    }
  }, [targetDb, txDb])

  useFocusEffect(
    useCallback(() => {
      load()
    }, [load]),
  )

  if (loading) {
    return <Loading />
  }

  return (
    <View style={{ flex: 1 }}>
      <StatusBar barStyle="light-content" />
      <HomeHeader data={summary} />

      <List
        title="Metas"
        data={targets}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <Target
            data={item}
            onPress={() => router.navigate(`/in-progress/${item.id}`)}
          />
        )}
        emptyMessage="Nenhuma meta. Toque em nova meta para criar."
        containerStyle={{ paddingHorizontal: 24 }}
      />

      <View style={{ padding: 24, paddingBottom: 32 }}>
        <Button title="Nova meta" onPress={() => router.navigate('/target')} />
      </View>
    </View>
  )
}
