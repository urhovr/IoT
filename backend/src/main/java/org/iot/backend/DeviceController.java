package org.iot.backend;

import java.time.Instant;
import java.util.List;
import org.springframework.data.domain.Limit;
import org.springframework.web.bind.annotation.*;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;

@RestController
@RequestMapping("/api/devices")
public class DeviceController {
    private final ReadingRepository repository;
    private final JsonMapper json;

    public DeviceController(ReadingRepository repository, JsonMapper json) {
        this.repository = repository;
        this.json = json;
    }

    public record ReadingResponse(Long id, String deviceId, Instant receivedAt, JsonNode data) {}

    @GetMapping
    public List<String> devices() {
        return repository.findDistinctDeviceIds();
    }

    @GetMapping("/{deviceId}/readings")
    public List<ReadingResponse> readings(
            @PathVariable String deviceId,
            @RequestParam(defaultValue = "1970-01-01T00:00:00Z") Instant from,
            @RequestParam(required = false) Instant to,
            @RequestParam(defaultValue = "100") int limit) {
        Instant end = to != null ? to : Instant.now();
        return repository
                .findByDeviceIdAndReceivedAtBetweenOrderByReceivedAtDesc(
                        deviceId, from.toEpochMilli(), end.toEpochMilli(),
                        Limit.of(Math.max(1, Math.min(limit, 1000))))
                .stream()
                .map(r -> new ReadingResponse(r.getId(), r.getDeviceId(),
                        Instant.ofEpochMilli(r.getReceivedAt()), json.readTree(r.getPayload())))
                .toList();
    }
}