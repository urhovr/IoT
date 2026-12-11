import { View, Text, StyleSheet, Pressable } from 'react-native';
import { useState } from 'react';
import { LineChart } from 'react-native-chart-kit';
import { Dimensions } from 'react-native';

export default function HistoryScreen() {
  const [timeRange, setTimeRange] = useState('5 min');
  const [temperatureData, setTemperatureData] = useState({
  labels: ['1m', '2m', '3m', '4m', '5m'],
  datasets: [
    {
      data: [22.5, 23.1, 22.8, 24.0, 23.5],
    },
  ],
  });
  return (
    <View style={styles.main}>
      <View style={styles.container}>
        <Text style={styles.htext}>HISTORY</Text>
      </View>
      <View style={styles.buttons}>
        <Pressable
            style={[
                styles.timeButton,
                timeRange === '5 min' && styles.activeButton,
            ]}
            onPress={() => setTimeRange('5 min')}
            >
            <Text style={[
                styles.buttonText,
                timeRange === '5 min' && styles.activeButtonText,
            ]}>
                5 min
            </Text>
        </Pressable>
        <Pressable
            style={[
                styles.timeButton,
                timeRange === '1 hour' && styles.activeButton,
            ]}
            onPress={() => setTimeRange('1 hour')}
            >
            <Text style={[
                styles.buttonText,
                timeRange === '1 hour' && styles.activeButtonText,
            ]}>
                1 hour
            </Text>
        </Pressable>
        <Pressable
            style={[
                styles.timeButton,
                timeRange === '24 hours' && styles.activeButton,
            ]}
            onPress={() => setTimeRange('24 hours')}
            >
            <Text style={[
                styles.buttonText,
                timeRange === '24 hours' && styles.activeButtonText,
            ]}>
                24 hours
            </Text>
        </Pressable>
      </View>
      <Text style={styles.graphTitle}>Temperature</Text>
      <LineChart
        data={temperatureData}
        width={Dimensions.get('window').width - 40}
        height={220}
        yAxisSuffix="°C"
        chartConfig={{
            backgroundColor: '#ffffff',
            backgroundGradientFrom: '#ffffff',
            backgroundGradientTo: '#ffffff',
            decimalPlaces: 1,
            color: (opacity = 1) => `rgba(115, 135, 123, ${opacity})`,
            labelColor: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
            propsForDots: {
            r: '5',
            strokeWidth: '2',
            stroke: '#73877B',
            },
        }}
        bezier
        style={{
            marginVertical: 16,
            borderRadius: 12,
        }}
        />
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
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 12,
  },
  htext: {
    fontSize: 24,
    fontWeight: '700',
    color: '#BDBBB6'
  },
  buttons: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 20,
    justifyContent: 'center',
  },
  timeButton: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 8,
    backgroundColor: '#e5e7eb',
  },
  activeButton: {
    backgroundColor: '#73877B',
  },
  buttonText: {
    color: '#333333',
    fontWeight: '600',
  },
    activeButtonText: {
    color: '#ffffff',
  },
  graphTitle: {
    fontSize: 20,
    fontWeight: '700',
    marginLeft: 20,
    marginTop: 20,
    color: '#333333',
  },
});