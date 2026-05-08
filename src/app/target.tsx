import { Button } from '@/components/Button'
import { CurrencyInput } from '@/components/CurrencyInput'
import { Input } from '@/components/Input'
import { PageHeader } from '@/components/PageHeader'
import { useTargetDatabase } from '@/hooks/useTargetDatabase'
import { useLocalSearchParams, router } from 'expo-router'
import { useEffect, useState } from 'react'
import { Alert, View } from 'react-native'

export default function Target() {
  const params = useLocalSearchParams<{ id?: string }>()
  const { create, update, show, remove } = useTargetDatabase()
  const [name, setName] = useState('')
  const [amount, setAmount] = useState(0)
  const [isProcessing, setIsProcessing] = useState(false)

  useEffect(() => {
    if (!params.id) return
    const id = Number(params.id)
    ;(async () => {
      const row = await show(id)
      if (row) {
        setName(row.name)
        setAmount(row.amount)
      }
    })()
  }, [params.id, show])

  async function handleSave() {
    if (!name.trim() || amount <= 0) {
      Alert.alert(
        'Atenção',
        'Preencha o nome e o valor precisa ser maior que zero.',
      )
      return
    }
    setIsProcessing(true)
    try {
      if (params.id) {
        await update({
          id: Number(params.id),
          name: name.trim(),
          amount,
        })
        Alert.alert('Sucesso!', 'Meta atualizada com sucesso!', [
          { text: 'Ok', onPress: () => router.back() },
        ])
      } else {
        await create({ name: name.trim(), amount })
        Alert.alert('Nova Meta', 'Meta criada com sucesso!', [
          { text: 'Ok', onPress: () => router.back() },
        ])
      }
    } catch (e) {
      console.error(e)
      Alert.alert('Erro', 'Não foi possível salvar.')
    } finally {
      setIsProcessing(false)
    }
  }

  function handleRemove() {
    Alert.alert('Remover', 'Deseja realmente remover?', [
      { text: 'Não', style: 'cancel' },
      {
        text: 'Sim',
        onPress: async () => {
          if (!params.id) return
          setIsProcessing(true)
          try {
            await remove(Number(params.id))
            router.back()
          } catch (e) {
            console.error(e)
            Alert.alert('Erro', 'Não foi possível remover.')
          } finally {
            setIsProcessing(false)
          }
        },
      },
    ])
  }

  return (
    <View style={{ flex: 1, padding: 24 }}>
      <PageHeader
        title="Meta"
        subtitle="Economize para alcançar sua meta financeira."
        rightButton={
          params.id
            ? { icon: 'delete', onPress: handleRemove }
            : undefined
        }
      />

      <View style={{ marginTop: 32, gap: 24 }}>
        <Input
          label="Nova meta"
          placeholder="Ex: Viagem para praia, Apple Watch"
          value={name}
          onChangeText={setName}
        />

        <CurrencyInput
          label="Valor alvo (R$)"
          value={amount}
          onChangeValue={(v) => setAmount(v ?? 0)}
        />

        <Button
          title="Salvar"
          onPress={handleSave}
          isProcessing={isProcessing}
        />
      </View>
    </View>
  )
}
