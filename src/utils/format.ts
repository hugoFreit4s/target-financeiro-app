const brl = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
})

export function numberToCurrency(amount: number) {
  return brl.format(amount)
}
