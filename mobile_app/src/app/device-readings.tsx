import { View, Text, Pressable, StyleSheet } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState, useEffect } from 'react';
import { SERVER_URL } from '../../config/server';

export default function DeviceReadingsScreen() {
    const { deviceId } = useLocalSearchParams<{ deviceId: string }>();
    const [readings, setReadings] = useState<any[]>([]);

    const testReadings = [
        {
            id: 1,
            deviceId: 'test-device',
            receivedAt: '2026-12-31T10:00:00Z',
            data: {
            temperature: 22.5,
            humidity: 45,
            pressure: 1013,
            },
        },
        {
            id: 2,
            deviceId: 'test-device',
            receivedAt: '2026-12-31T10:05:00Z',
            data: {
            temperature: 23.1,
            humidity: 46,
            pressure: 1012,
            },
        },
        {
            id: 3,
            deviceId: 'test-device',
            receivedAt: '2026-12-31T10:10:00Z',
            data: {
            temperature: 23.4,
            humidity: 44,
            pressure: 1011,
            },
        },
    ];

    const fetchReadings = async () => {
        try {
            const response = await fetch(
            `${SERVER_URL}/api/devices/${deviceId}/readings`,
            {
                headers: {
                Authorization: 'Basic ' + btoa('user:dev'),
                },
            }
            );

            const data = await response.json();

            setReadings(data);

            console.log('Readings:', data);
        } catch (error) {
            console.log('Fetch readings error:', error);
        }
    };

    const latestReading = readings[readings.length - 1];

    const temperature = latestReading?.data.temperature;
    const humidity = latestReading?.data.humidity;

    const router = useRouter();

    useEffect(() => {
        fetchReadings();
    }, [deviceId]);

    return (
        <View>
            <Text style={styles.deviceText}>Device: {deviceId}</Text>
                {latestReading && (
                    <View style={styles.sensorRow}>
                        <View style={styles.card}>
                            <Text style={styles.sensorLabel}>Temperature</Text>
                            <Text style={styles.valuetext}>{temperature} °C</Text>
                        </View>

                        <View style={styles.card}>
                            <Text style={styles.sensorLabel}>Humidity</Text>
                            <Text style={styles.valuetext}>{humidity} %</Text>
                        </View>
                    </View>
                )}
            <Pressable
                style={styles.historyButton}
                onPress={() =>
                    router.push({
                    pathname: '/history',
                    params: { deviceId: deviceId },
                    })
                }
                >
                <Text style={styles.historyButtonText}>View History</Text>
            </Pressable>
        </View>
    );
}

const styles = StyleSheet.create({
  sensorRow: {
    flexDirection: 'row',
    width: '100%',
    gap: 12,
    paddingHorizontal: 8,
  },

  sensorLabel: {
    fontSize: 16,
    color: '#404040',
    marginBottom: 8,
  },

  card: {
    flex: 1,
    width: 0,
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

  valuetext: {
    fontSize: 28,
    fontWeight: '700',
  },

  historyButton: {
    backgroundColor: '#73877B',
    padding: 14,
    margin: 8,
    borderRadius: 12,
    alignItems: 'center',
  },

  historyButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 700,
  },

  deviceText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#73877B',
    backgroundColor: '#F5E4D7',
    padding: 12,
    marginHorizontal: 16,
    marginVertical: 10,
    borderRadius: 8,
  },
});