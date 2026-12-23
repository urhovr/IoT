package org.iot.backend;

import java.util.List;
import org.springframework.data.domain.Limit;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;


public interface ReadingRepository extends JpaRepository<Reading, Long> {
    List<Reading> findByDeviceIdAndReceivedAtBetweenOrderByReceivedAtDesc(
            String deviceId, long from, long to, Limit limit);

    @Query("select distinct r.deviceId from Reading r order by r.deviceId")
    List<String> findDistinctDeviceIds();
}
