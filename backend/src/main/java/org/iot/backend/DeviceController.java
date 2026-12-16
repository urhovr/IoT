package org.iot.backend;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class DeviceController {
    @GetMapping("/api/devices")
    public String device() {
        return "I am a list of devices";
    }
}