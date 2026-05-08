import { Button } from '@/components/Button'
import { CurrencyInput } from '@/components/CurrencyInput'
import { Input } from '@/components/Input'
import { PageHeader } from '@/components/PageHeader'
import { TransactionType } from '@/components/TransactionType'
import { useTransactionsDatabase } from '@/hooks/useTransactionsDatabase'
import { TransactionTypes } from '@/utils/TransactionTypes'
import { router, useLocalSearchParams } from 'expo-router'
import { useState } from 'react'
import { Alert, View } from 'react-native'

export default function Transaction() {
  const [type, setType] = useState(TransactionTypes.Input)
  const [amount, setAmount] = useState(0)
  const [observation, setObservation] = useState('')
  const [isCreating, setIsCreating] = useState(false)
  const params = useLocalSearchParams<{ id: string }>()
  const { create } = useTransactionsDatabase()

  async function handleCreate() {
    if (amount <= 0) {
      Alert.alert(
        'Atenção!',
        'Preencha o valor. A transação deve ser maior que zero.',
      )
      return
    }
    setIsCreating(true)
    try {
      const signed =
        type === TransactionTypes.Output ? amount * -1 : amount
      await create({
        target_id: Number(params.id),
        amount: signed,
        observation,
      })
      Alert.alert('Sucesso', 'Transação salva!', [
        { text: 'Ok', onPress: () => router.back() },
      ])
    } catch (e) {
      console.error(e)
      Alert.alert('Erro', 'Não foi possível salvar.')
    } finally {
      setIsCreating(false)
    }
  }

  return (
    <View style={{ flex: 1, padding: 24 }}>
      <PageHeader
        title="Nova transação"
        subtitle="A cada valor guardado você fica mais próximo da sua meta. Se esforce para guardar e evitar retirar."
      />

      <View style={{ marginTop: 32, gap: 24 }}>
        <TransactionType selected={type} onChange={setType} />

        <CurrencyInput
          label="Valor (R$)"
          value={amount}
          onChangeValue={(v) => setAmount(v ?? 0)}
        />

        <Input
          label="Motivo"
          placeholder="Ex: Investir em CDB de 110% no banco XPTO"
          value={observation}
          onChangeText={setObservation}
        />

        <Button
          title="Salvar"
          onPress={handleCreate}
          isProcessing={isCreating}
        />
      </View>
    </View>
  )
}
