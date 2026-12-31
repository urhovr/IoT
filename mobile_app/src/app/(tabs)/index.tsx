import { View, Text, StyleSheet, Pressable, Button } from 'react-native';
import { useState } from 'react';
import { useEffect } from 'react';
import * as Notifications from 'expo-notifications';
import { SERVER_URL } from '../../../config/server';
import { useRouter } from 'expo-router';

async function sendAlarmNotification(message: string) {
  await Notifications.scheduleNotificationAsync({
    content: {
      title: 'IoT Alarm!',
      body: message,
      sound: 'default',
    },
    trigger: null,
  });
}

export default function HomeScreen() {
  const [status, setStatus] = useState('OFFLINE');
  const [temperature, setTemperature] = useState('NOT CONNECTED');
  const [humidity, setHumidity] = useState('NOT CONNECTED');
  const [pressure, setPressure] = useState('NOT CONNECTED');
  const [devices, setDevices] = useState<string[]>([]);
  const [lastUpdated, setLastUpdated] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const router = useRouter();

  const testDevices = [
    'test-device-1',
    'test-device-2',
    'test-device-3',
  ];

  const fetchDevices = async () => {
    try {
      console.log('Requesting:', `${SERVER_URL}/api/devices`);

      const response = await fetch(`${SERVER_URL}/api/devices`, {
        headers: {
          Authorization: 'Basic ' + btoa('user:dev'),
        },
      });

      console.log('Response status:', response.status);

      const data = await response.json();

      setDevices(data);
      setLastUpdated(new Date().toLocaleTimeString());

      console.log('Devices:', data);
    } catch (error) {
      console.log('Fetch error:', error);
    }
  };

  useEffect(() => {
    fetchDevices();
  }, []);

return (
  <View style={styles.main}>
    <View style={styles.container}>
      <Text style={styles.htext}>DASHBOARD</Text>
    </View>

    <Text style={styles.sensortext}>Connected devices</Text>

    {devices.length === 0 && (
      <Text>No devices found.</Text>
    )}

    {devices.map((device) => (
      <Pressable
        key={device}
        style={styles.deviceButton}
        onPress={() =>
          router.push({
            pathname: '/device-readings',
            params: { deviceId: device },
          })
        }
      >
        <Text style={styles.deviceButtonText}>{device}</Text>
      </Pressable>
    ))}

    <Text>
      Last refresh: {lastUpdated ?? 'Not yet refreshed'}
    </Text>
    <View style={styles.refreshContainer}>
     <Button title="Refresh devices" onPress={fetchDevices} />
    </View>
  </View>
);
}

const styles = StyleSheet.create({
  main: {
    flex: 1,
    backgroundColor: '#f9f9f9'
  },
  container: {
    padding: 40,
    alignItems: 'center',
    backgroundColor: '#73877B',
  },
  card: {
    padding: 16,
    margin: 8,
    minHeight: 150,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F5E4D7',
    borderWidth: 1,
    borderColor: '#E5D1D0',
    borderRadius: 12,
  },
  htext: {
    fontSize: 24,
    fontWeight: '700',
    color: '#BDBBB6'
  },
  sensortext: {
    fontSize: 16,
    color: '#404040',
  },
  valuetext: {
    fontSize: 28,
    fontWeight: '700',
  },
  statuscard: {
    position: 'absolute',
    bottom: 20,
    right: 20,
    padding: 16,
    backgroundColor: '#ffffff',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e5e7eb'
  },
  statustext: {
    color: '#15803d',
    fontSize: 12,
    fontWeight: '700',
  },
  deviceButton: {
    backgroundColor: '#F5E4D7',
    padding: 16,
    marginHorizontal: 16,
    marginVertical: 6,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5D1D0',
  },

  deviceButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#404040',
  },
  refreshContainer: {
    position: 'absolute',
    bottom: 20,
    left: 16,
    right: 16,
  },
});