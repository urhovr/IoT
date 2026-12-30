package org.iot.backend;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import tools.jackson.core.JacksonException;
import tools.jackson.databind.json.JsonMapper;

@Service
public class ReadingService {
    private static final Logger log = LoggerFactory.getLogger(ReadingService.class);
    private final ReadingRepository repository;
    private final JsonMapper json;

    public ReadingService(ReadingRepository repository, JsonMapper json) {
        this.repository = repository;
        this.json = json;
    }

    // topic format: devices/{deviceId}/telemetry
    public void save(String topic, String payload) {
        log.info("MQTT message on {}:{}", topic, payload);
        try {
            json.readTree(payload);
        } catch (JacksonException e) {
            log.warn("Ignoring non-JSON message on {}", topic);
            return;
        }
        String deviceId = topic.split("/")[1];
        repository.save(new Reading(deviceId, topic, payload, System.currentTimeMillis()));
    }
}