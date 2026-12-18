from umqtt.simple import MQTTClient
import config

def connect_wifi(wlan):
    wlan.active(True)
    try:
        wlan.disconnect()
    except OSError:
        pass
    wlan.connect(config.WIFI_SSID, config.WIFI_PASSWORD)
    print("wifi connecting to", config.WIFI_SSID)

class Publisher(MQTTClient):
    def wait_msg(self):
        if self.sock.read(1) != b"\x40":
            raise OSError("expected PUBACK")
        return 0x40

def connect_mqtt():
    client = Publisher(
        config.DEVICE_NAME.encode(),
        config.MQTT_BROKER,
        port=config.MQTT_PORT,
        keepalive=120
    )
    try:
        client.connect(timeout=5)
        print("mqtt connected")
        return client
    except Exception:
        close_mqtt(client)
        raise

def close_mqtt(client):
    if client is not None and client.sock is not None:
        try:
            client.sock.close()
        except OSError:
            pass
