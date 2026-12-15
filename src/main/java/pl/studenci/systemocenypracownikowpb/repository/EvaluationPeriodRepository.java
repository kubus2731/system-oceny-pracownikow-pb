package pl.studenci.systemocenypracownikowpb.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import pl.studenci.systemocenypracownikowpb.entity.EvaluationPeriod;

import java.util.Optional;

public interface EvaluationPeriodRepository extends JpaRepository<EvaluationPeriod, Long> {
    Optional<EvaluationPeriod> findByCode(String code);
}