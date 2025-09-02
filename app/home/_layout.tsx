import { Stack } from 'expo-router';

export default function HomeStack() {
  return (
    <Stack>
      <Stack.Screen name="index" options={{ headerShown: false }} />
      <Stack.Screen name="orders" options={{ title: 'Order Summary' }} />
      <Stack.Screen name="selectOrder" options={{ headerShown: false }} />
    </Stack>
  );
}
