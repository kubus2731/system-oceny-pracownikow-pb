package pl.studenci.systemocenypracownikowpb.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import pl.studenci.systemocenypracownikowpb.entity.EvaluationArea;

import java.util.List;

public interface EvaluationAreaRepository extends JpaRepository<EvaluationArea, Long> {
    List<EvaluationArea> findAllBySystemIdOrderBySortOrderAsc(Long systemId);
}