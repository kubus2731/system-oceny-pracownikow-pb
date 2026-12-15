package pl.studenci.systemocenypracownikowpb.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import pl.studenci.systemocenypracownikowpb.entity.EvaluationCategory;

import java.util.List;

public interface EvaluationCategoryRepository extends JpaRepository<EvaluationCategory, Long> {
    List<EvaluationCategory> findAllByAreaIdOrderBySortOrderAsc(Long areaId);
}