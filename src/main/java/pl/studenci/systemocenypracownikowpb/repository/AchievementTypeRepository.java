package pl.studenci.systemocenypracownikowpb.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import pl.studenci.systemocenypracownikowpb.entity.AchievementType;

import java.util.List;

public interface AchievementTypeRepository extends JpaRepository<AchievementType, Long> {
    List<AchievementType> findAllByCategoryId(Long categoryId);
}