import { Stack } from 'expo-router';

export default function RootLayout() {
  return (
    <Stack>
      <Stack.Screen name="index" options={{ title: 'Orders Summary' }} />
      {/* <Stack.Screen name="addDishes" options={{ title: 'Add Dishes' }} /> */}
    </Stack>
  );
}
