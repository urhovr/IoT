WIFI_SSID = "wifi name here"
WIFI_PASSWORD = "wifi password here"

MQTT_BROKER = "10.235.125.8" # need to replace probably
MQTT_PORT = 1883
DEVICE_NAME = "pico-01"
MQTT_TOPIC = ("sensors/" + DEVICE_NAME).encode()

DHT_PIN = 15
SAMPLE_MS = 3000
TEMP_CHANGE = 5 # .5 celsius
HUM_CHANGE = 10 # 1 percentage point relative humidity
HEARTBEAT_MS = 60000
BUFFER_CAPACITY = 120
