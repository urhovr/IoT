import { View, Text, Dimensions, StyleSheet } from 'react-native';
import { LineChart } from 'react-native-chart-kit';
import { useLocalSearchParams } from 'expo-router';
import { useState, useEffect } from 'react';
import { SERVER_URL } from '../../config/server';

export default function DeviceHistoryScreen() {
    const { deviceId } = useLocalSearchParams<{ deviceId: string }>();
    const [readings, setReadings] = useState<any[]>([]);
    const testReadings = [
        {
            id: 1,
            deviceId: 'test-device',
            receivedAt: '2026-12-31T10:00:00Z',
            data: { temperature: 21.5, humidity: 45 },
        },
        {
            id: 2,
            deviceId: 'test-device',
            receivedAt: '2026-12-31T10:05:00Z',
            data: { temperature: 22.1, humidity: 46 },
        },
        {
            id: 3,
            deviceId: 'test-device',
            receivedAt: '2026-12-31T10:10:00Z',
            data: { temperature: 23.4, humidity: 44 },
        },
        {
            id: 4,
            deviceId: 'test-device',
            receivedAt: '2026-12-31T10:15:00Z',
            data: { temperature: 22.8, humidity: 47 },
        },
        {
            id: 5,
            deviceId: 'test-device',
            receivedAt: '2026-12-31T10:20:00Z',
            data: { temperature: 24.2, humidity: 43 },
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
        } catch (error) {
            console.log('Fetch history error:', error);
        }
    };
    useEffect(() => {
        fetchReadings();
    }, [deviceId]);

    const screenWidth = Dimensions.get('window').width;

    const temperatureData = {
        labels: readings.map((reading) =>
            new Date(reading.receivedAt).toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit',
            })
        ),
        datasets: [
            {
            data: readings
                .map((reading) => reading.data.temperature)
                .filter((value) => typeof value === 'number')
            },
        ],
    };

    const humidityData = {
        labels: readings.map((reading) =>
            new Date(reading.receivedAt).toLocaleTimeString([], {
                hour: '2-digit',
                minute: '2-digit',
                })
            ),
        datasets: [
            {
            data: readings
                .map((reading) => reading.data.humidity)
                .filter((value) => typeof value === 'number')
            },
        ],
    };

    return (
        <View>
            <Text style={styles.deviceText}>Device: {deviceId}</Text>
            {readings.length === 0 ? (
                <Text>No historical readings available.</Text>
            ) : (
            <View>
                <Text>Temperature History (°C)</Text>

                <LineChart
                data={temperatureData}
                width={screenWidth}
                height={220}
                yAxisSuffix="°C"
                chartConfig={{
                    backgroundColor: '#F5E4D7',
                    backgroundGradientFrom: '#F5E4D7',
                    backgroundGradientTo: '#F5E4D7',
                    decimalPlaces: 1,
                    color: (opacity = 1) => `rgba(115, 135, 123, ${opacity})`,
                    labelColor: (opacity = 1) => `rgba(64, 64, 64, ${opacity})`,
                    propsForDots: {
                    r: '4',
                    strokeWidth: '2',
                    stroke: '#73877B',
                    },
                }}
                bezier
                style={{
                    marginVertical: 8,
                    borderRadius: 12,
                }}
                />
                <Text>Humidity History (%)</Text>

                <LineChart
                data={humidityData}
                width={screenWidth}
                height={220}
                yAxisSuffix="%"
                chartConfig={{
                    backgroundColor: '#F5E4D7',
                    backgroundGradientFrom: '#F5E4D7',
                    backgroundGradientTo: '#F5E4D7',
                    decimalPlaces: 1,
                    color: (opacity = 1) => `rgba(115, 135, 123, ${opacity})`,
                    labelColor: (opacity = 1) => `rgba(64, 64, 64, ${opacity})`,
                    propsForDots: {
                    r: '4',
                    strokeWidth: '2',
                    stroke: '#73877B',
                    },
                }}
                bezier
                style={{
                    marginVertical: 8,
                    borderRadius: 12,
                }}
                />
            </View>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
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