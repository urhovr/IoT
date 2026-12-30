package org.iot.backend;

import jakarta.persistence.*;

@Entity
@Table(name = "readings", indexes = @Index(columnList = "device_id, received_at"))
public class Reading {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "device_id", nullable = false)
    private String deviceId;

    @Column(nullable = false)
    private String topic;

    @Column(nullable = false, length = 4000)
    private String payload;

    @Column(name = "received_at", nullable = false)
    private long receivedAt;

    protected Reading() {}

    public Reading(String deviceId, String topic, String payload, long receivedAt) {
        this.deviceId = deviceId;
        this.topic = topic;
        this.payload = payload;
        this.receivedAt = receivedAt;
    }

    public Long getId() { return id; }
    public String getDeviceId() { return deviceId; }
    public String getPayload() { return payload; }
    public long getReceivedAt() { return receivedAt; }
}