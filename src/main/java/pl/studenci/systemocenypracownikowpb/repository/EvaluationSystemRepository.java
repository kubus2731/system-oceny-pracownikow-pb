package pl.studenci.systemocenypracownikowpb.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import pl.studenci.systemocenypracownikowpb.entity.EvaluationSystem;

import java.util.Optional;

public interface EvaluationSystemRepository extends JpaRepository<EvaluationSystem, Long> {
    Optional<EvaluationSystem> findByCode(String code);
}