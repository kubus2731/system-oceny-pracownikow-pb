package pl.studenci.systemocenypracownikowpb.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import pl.studenci.systemocenypracownikowpb.entity.EvaluationMinimum;

import java.util.List;

public interface EvaluationMinimumRepository extends JpaRepository<EvaluationMinimum, Long> {
    List<EvaluationMinimum> findAllBySystemId(Long systemId);
}