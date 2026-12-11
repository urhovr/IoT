import { View, Text, StyleSheet, Pressable } from 'react-native';
import { useState } from 'react';
import * as Notifications from 'expo-notifications';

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

  return (
    <View style={styles.main}>
      <View style={styles.container}>
        <Text style={styles.htext}>DASHBOARD</Text>
      </View>
      <View style={styles.card}>
        <Text style={styles.sensortext}>Temperature</Text>
        <Text style={styles.valuetext}>{temperature} °C</Text>
      </View>
      <View style={styles.card}>
        <Text style={styles.sensortext}>Humidity</Text>
        <Text style={styles.valuetext}>{humidity}%</Text>
      </View>
      <View style={styles.card}>
        <Text style={styles.sensortext}>Pressure</Text>
        <Text style={styles.valuetext}>{pressure} hPa</Text>
      </View>
      <View style={styles.statuscard}>
        <Text style={[
          styles.statustext,
        { color: status == 'ONLINE' ? 'green' : '#aaaaaa'}
        ]}>
          {status}
        </Text>
      </View>
      <Pressable
        onPress={() => sendAlarmNotification('Temperature exceeded 29 °C!')}
      >
        <Text>Test Alarm</Text>
      </Pressable>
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
});