import time
import json
import network
import ntptime
import dht

from machine import Pin
from umqtt.simple import MQTTException
from connect import connect_wifi, connect_mqtt, close_mqtt
import config

def median(history, value):
    history.append(value)
    if len(history) > 3:
        history.pop(0)
    return sorted(history)[1] if len(history) == 3 else value

def main():
    sensor = dht.DHT22(Pin(config.DHT_PIN))
    wlan = network.WLAN(network.STA_IF)
    wlan.active(True)
    client = None
    clock_ready = False

    temperatures = []
    humidities = []
    queue = []
    last = None

    now = time.ticks_ms()
    next_wifi = next_mqtt = next_sync = now
    next_sample = time.ticks_add(now, config.SAMPLE_MS)

    try:
        while True:
            now = time.ticks_ms()

            # connect or reconnect
            if not wlan.isconnected():
                close_mqtt(client)
                client = None
                if time.ticks_diff(now, next_wifi) >= 0:
                    next_wifi = time.ticks_add(now, 15000)
                    try:
                        connect_wifi(wlan)
                    except OSError as err:
                        print("wifi error: ", err)
            else:
                next_wifi = now

                # one time setup for pico clock
                if not clock_ready and time.ticks_diff(now, next_sync) >= 0:
                    next_sync = time.ticks_add(now, 30000)
                    try:
                        ntptime.settime()
                        clock_ready = True
                        print("clock synchronized")
                    except OSError as err:
                        print("clock error: ", err)

            # read measurements, queue if valid and value changed meaningfully
            now = time.ticks_ms()
            if clock_ready and time.ticks_diff(now, next_sample) >= 0:
                next_sample = time.ticks_add(now, config.SAMPLE_MS)
                try:
                    sensor.measure()
                    timestamp = time.time()
                    t, h = sensor.temperature(), sensor.humidity()
                    if not -40 <= t <= 80 or not 0 <= h <= 100:
                        raise ValueError("invalid sensor reading")

                    temp = median(temperatures, int(round(t * 10)))
                    hum = median(humidities, int(round(h * 10)))

                    if (last is None or abs(temp - last[1]) >= config.TEMP_CHANGE or abs(hum - last[2]) >= config.HUM_CHANGE or time.ticks_diff(now, last[0]) >= config.HEARTBEAT_MS):
                        if len(queue) >= config.BUFFER_CAPACITY:
                            queue.pop(0)
                            print("queue full, oldest reading dropped")

                        queue.append(('{{"name":{},"timestamp":{},"temperature":{:.1f},"humidity":{:.1f}}}').format(json.dumps(config.DEVICE_NAME), timestamp, temp / 10, hum / 10).encode())
                        last = (now, temp, hum)
                        print("in queue:", len(queue))
                    else:
                        print("values didn't change enough, no publish")
                except (OSError, ValueError) as err:
                    print("sensor error: ", err)

            # publish the oldest reading first
            now = time.ticks_ms()
            if wlan.isconnected() and queue and time.ticks_diff(now, next_mqtt) >= 0:
                try:
                    if client is None:
                         client = connect_mqtt()
                    client.sock.settimeout(5)
                    if client.pid >= 65535:
                        client.pid = 0
                    client.publish(config.MQTT_TOPIC, queue[0], qos=1)
                    print("published: ", queue.pop(0).decode())
                    next_mqtt = time.ticks_ms()
                except (OSError, MQTTException, AssertionError) as err:
                    print("mqtt error:", err)
                    close_mqtt(client)
                    client = None
                    next_mqtt = time.ticks_add(time.ticks_ms(), 5000)

            time.sleep_ms(100)
    finally:
        close_mqtt(client)

if __name__ == "__main__":
    main()

