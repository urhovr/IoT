"""
MQTT sensor subscriber for an IoT backend.

Subscribes to an MQTT broker, keeps the latest reading from each sensor device,
and notifies registered listeners whenever new data arrives. Right now the only
listener prints to the console.

Requirements:
    pip install paho-mqtt

Configuration (optional environment variables):
    MQTT_HOST       broker hostname            (default: localhost)
    MQTT_PORT       broker port                (default: 1883)
    MQTT_TOPIC      topic filter to subscribe  (default: sensors/#)
    MQTT_USERNAME   username, if required
    MQTT_PASSWORD   password, if required
    MQTT_CLIENT_ID  client id                  (default: iot-backend)

Expected payload: JSON, e.g. {"temperature": 21.4, "humidity": 40}
Non-JSON payloads are stored as raw text under the key "value".
The device id is taken from the last segment of the topic
(e.g. "sensors/device-01" -> "device-01").
"""

import json
import logging
import os
import signal
import threading
from dataclasses import asdict, dataclass, field
from datetime import datetime, timezone
from typing import Any, Callable

import paho.mqtt.client as mqtt

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s %(levelname)s %(name)s: %(message)s",
)
log = logging.getLogger("mqtt-backend")


# --------------------------------------------------------------------------- #
# Data model
# --------------------------------------------------------------------------- #
@dataclass
class SensorReading:
    device_id: str
    topic: str
    data: dict[str, Any]
    received_at: str = field(
        default_factory=lambda: datetime.now(timezone.utc).isoformat()
    )

    def to_dict(self) -> dict[str, Any]:
        """JSON-serialisable form, should be usable with frontend?"""
        return asdict(self)


Listener = Callable[[SensorReading], None]


class SensorStore:
    """
    Store of the latest reading per device, with a simple
    publish/subscribe mechanism for listeners.
    """

    def __init__(self) -> None:
        self._latest: dict[str, SensorReading] = {}
        self._listeners: list[Listener] = []
        self._lock = threading.Lock()

    def add_listener(self, listener: Listener) -> None:
        with self._lock:
            self._listeners.append(listener)

    def update(self, reading: SensorReading) -> None:
        with self._lock:
            self._latest[reading.device_id] = reading
            listeners = list(self._listeners)
        for listener in listeners:
            try:
                listener(reading)
            except Exception:
                log.exception("Listener %r failed", listener)

    def snapshot(self) -> dict[str, dict[str, Any]]:
        """Latest reading for every device for a REST endpoint."""
        with self._lock:
            return {dev: r.to_dict() for dev, r in self._latest.items()}


# --------------------------------------------------------------------------- #
# MQTT subscriber
# --------------------------------------------------------------------------- #
class MqttSubscriber:
    def __init__(
        self,
        store: SensorStore,
        host: str,
        port: int,
        topic: str,
        client_id: str,
        username: str | None = None,
        password: str | None = None,
    ) -> None:
        self.store = store
        self.host = host
        self.port = port
        self.topic = topic

        self.client = mqtt.Client(
            callback_api_version=mqtt.CallbackAPIVersion.VERSION2,
            client_id=client_id,
        )
        if username:
            self.client.username_pw_set(username, password)

        self.client.on_connect = self._on_connect
        self.client.on_disconnect = self._on_disconnect
        self.client.on_message = self._on_message
        self.client.reconnect_delay_set(min_delay=1, max_delay=30)

    # -- lifecycle ---------------------------------------------------------- #
    def start(self) -> None:
        """Connect and run the network loop in a background thread."""
        log.info("Connecting to %s:%s ...", self.host, self.port)
        self.client.connect_async(self.host, self.port, keepalive=60)
        self.client.loop_start()

    def stop(self) -> None:
        self.client.disconnect()
        self.client.loop_stop()
        log.info("MQTT subscriber stopped")

    # -- callbacks ---------------------------------------------------------- #
    def _on_connect(self, client, userdata, flags, reason_code, properties):
        if reason_code.is_failure:
            log.error("Connection failed: %s", reason_code)
            return
        log.info("Connected, subscribing to '%s'", self.topic)
        client.subscribe(self.topic, qos=1)

    def _on_disconnect(self, client, userdata, flags, reason_code, properties):
        if reason_code != 0:
            log.warning("Disconnect (%s), will retry", reason_code)

    def _on_message(self, client, userdata, msg: mqtt.MQTTMessage):
        reading = self._parse(msg)
        if reading is not None:
            self.store.update(reading)

    # -- helpers ------------------------------------------------------------ #
    @staticmethod
    def _parse(msg: mqtt.MQTTMessage) -> SensorReading | None:
        device_id = msg.topic.rstrip("/").split("/")[-1] or "unknown"
        try:
            text = msg.payload.decode("utf-8")
        except UnicodeDecodeError:
            log.warning("Ignoring non-UTF-8 payload on %s", msg.topic)
            return None

        try:
            parsed = json.loads(text)
            data = parsed if isinstance(parsed, dict) else {"value": parsed}
        except json.JSONDecodeError:
            data = {"value": text}

        return SensorReading(device_id=device_id, topic=msg.topic, data=data)


# --------------------------------------------------------------------------- #
# Listeners
# --------------------------------------------------------------------------- #
def print_reading(reading: SensorReading) -> None:
    """Console output for now."""
    values = ", ".join(f"{k}={v}" for k, v in reading.data.items())
    print(f"[{reading.received_at}] {reading.device_id}: {values}", flush=True)


# --------------------------------------------------------------------------- #
# Entry point
# --------------------------------------------------------------------------- #
def main() -> None:
    store = SensorStore()
    store.add_listener(print_reading)
    # store.add_listener(websocket_broadcaster.push)

    subscriber = MqttSubscriber(
        store=store,
        host=os.getenv("MQTT_HOST", "localhost"),
        port=int(os.getenv("MQTT_PORT", "1883")),
        topic=os.getenv("MQTT_TOPIC", "sensors/#"),
        client_id=os.getenv("MQTT_CLIENT_ID", "iot-backend"),
        username=os.getenv("MQTT_USERNAME"),
        password=os.getenv("MQTT_PASSWORD"),
    )

    stop_event = threading.Event()
    signal.signal(signal.SIGINT, lambda *_: stop_event.set())
    signal.signal(signal.SIGTERM, lambda *_: stop_event.set())

    subscriber.start()
    print("Listening for sensor data. Press Ctrl+C to stop.")
    stop_event.wait()
    subscriber.stop()


if __name__ == "__main__":
    main()
