## Running backend

Requires Java 17 (or newer)

If you have Maven, you can compile it from here or ask for precompiled .jar file.

Then you run it with command java -jar backend.jar

You may put an application.properties file in the same folder as .jar to set settings. These include:
```

spring.security.user.password=dev
mqtt.host=localhost
mqtt.port=1883
app.cors.origin=http://localhost:5173

```
MQTT host/port should point to MQTT host. 

app.cors.origin should match frontend exactly to use the test password. 

Note that the application will not finish startup if there is no MQTT host address. The last line is "Completed Initialization in {number} ms." if the application launched properly.

## API/Communication

The application assumes messages are sent to 'sensors/[device name]' topic.

Send a GET request to /api/devices to see list of devices.

Send a GET request to /api/devices/{device name}/readings to receive readings for the given device.

Readings also have:
```
?limit={int} for {int} number of most recent readings.
?from= for only showing readings after given ISO-8601 time/date.
?to= for only showing readings before given ISO-8601 time/date.
```
