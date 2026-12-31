package org.iot.backend;

import com.hivemq.client.mqtt.datatypes.MqttQos;
import com.hivemq.client.mqtt.mqtt5.Mqtt5Client;
import com.hivemq.client.mqtt.mqtt5.message.connect.Mqtt5Connect;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.integration.dsl.IntegrationFlow;
import org.springframework.integration.mqtt.client.core.Mqtt5ClientManager;
import org.springframework.integration.mqtt.client.inbound.Mqtt5MessageDrivenChannelAdapter;
import org.springframework.integration.mqtt.client.support.MqttHeaders;

import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;

@Configuration
@ConditionalOnProperty(
    name = "mqtt.enabled",
    havingValue = "true",
    matchIfMissing = true
)
public class MqttConfig {

    @Bean
    Mqtt5ClientManager mqttClientManager(@Value("${mqtt.host}") String host,
                                         @Value("${mqtt.port}") int port) {
        var config = Mqtt5Client.builder()
                .identifier("iot-backend")
                .serverHost(host)
                .serverPort(port)
                .automaticReconnectWithDefaultConfig()
                .build()
                .getConfig();
        var manager = new Mqtt5ClientManager(config);
        manager.setMqttConnect(Mqtt5Connect.builder().cleanStart(true).keepAlive(60).build());
        return manager;
    }

    @Bean
    IntegrationFlow mqttInbound(Mqtt5ClientManager manager, ReadingService readings) {
        var adapter = new Mqtt5MessageDrivenChannelAdapter(manager, "sensors/+");
        adapter.setQos(MqttQos.AT_LEAST_ONCE);
        adapter.setPayloadType(String.class);
        return IntegrationFlow.from(adapter)
                .handle(message -> readings.save(
                        (String) message.getHeaders().get(MqttHeaders.RECEIVED_TOPIC),
                        (String) message.getPayload()))
                .get();
    }
}