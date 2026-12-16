package org.iot.backend;

import java.util.List;
import org.springframework.data.domain.Limit;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ReadingRepository extends JpaRepository<Reading, Long> {
    List<Reading> findByDeviceIdAndReceivedAtBetweenOrderByReceivedAtDesc(
            String deviceId, long from, long to, Limit limit);
}
