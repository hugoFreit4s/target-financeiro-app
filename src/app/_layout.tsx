import { colors } from '@/theme/colors'
import { migrate } from '@/database/migrate'
import { Loading } from '@/components/Loading'
import {
  useFonts,
  Inter_400Regular,
  Inter_500Medium,
  Inter_700Bold,
} from '@expo-google-fonts/inter'
import { SQLiteProvider } from 'expo-sqlite'
import { Stack } from 'expo-router'
import { Suspense } from 'react'

export default function Layout() {
  const [fontsLoaded] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_700Bold,
  })

  if (!fontsLoaded) {
    return <Loading />
  }

  return (
    <Suspense fallback={<Loading />}>
      <SQLiteProvider
        databaseName="target.db"
        onInit={migrate}
        useSuspense
      >
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: colors.white },
          }}
        />
      </SQLiteProvider>
    </Suspense>
  )
}
