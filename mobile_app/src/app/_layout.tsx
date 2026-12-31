import { Stack } from 'expo-router';

export default function RootLayout() {
  return (
    <Stack>
      <Stack.Screen
        name="(tabs)"
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="device-readings"
        options={{ title: 'Device Readings' }}
      />
      <Stack.Screen
        name="device-history"
        options={{ title: 'Device History' }}
      />
    </Stack>
  );
}