package pl.studenci.systemocenypracownikowpb.service;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import pl.studenci.systemocenypracownikowpb.entity.*;
import pl.studenci.systemocenypracownikowpb.repository.*;

import java.util.List;

@Service
public class EvaluationSystemVersioningService {

    public static final String STATUS_DRAFT = "DRAFT";
    public static final String STATUS_ACTIVE = "ACTIVE";
    public static final String STATUS_ARCHIVED = "ARCHIVED";

    private final EvaluationSystemRepository systemRepository;
    private final EvaluationAreaRepository areaRepository;
    private final EvaluationCategoryRepository categoryRepository;
    private final AchievementTypeRepository achievementTypeRepository;
    private final EvaluationMinimumRepository minimumRepository;

    public EvaluationSystemVersioningService(
            EvaluationSystemRepository systemRepository,
            EvaluationAreaRepository areaRepository,
            EvaluationCategoryRepository categoryRepository,
            AchievementTypeRepository achievementTypeRepository,
            EvaluationMinimumRepository minimumRepository
    ) {
        this.systemRepository = systemRepository;
        this.areaRepository = areaRepository;
        this.categoryRepository = categoryRepository;
        this.achievementTypeRepository = achievementTypeRepository;
        this.minimumRepository = minimumRepository;
    }

    @Transactional
    public EvaluationSystem updateDraftSystem(Long systemId, String newName, String newDescription) {
        EvaluationSystem system = systemRepository.findById(systemId)
                .orElseThrow(() -> new IllegalArgumentException("Nie znaleziono systemu oceny: " + systemId));

        if (STATUS_ACTIVE.equals(system.getStatus()) || Boolean.TRUE.equals(system.getActive())) {
            throw new IllegalStateException("Aktywnej wersji systemu oceny nie można edytować. Utwórz nową wersję roboczą (DRAFT).");
        }

        if (newName != null && !newName.isBlank()) {
            system.setName(newName);
        }
        system.setDescription(newDescription);
        return systemRepository.save(system);
    }

    @Transactional
    public EvaluationSystem createDraftCopyFromActive(Long activeSystemId) {
        EvaluationSystem source = systemRepository.findById(activeSystemId)
                .orElseThrow(() -> new IllegalArgumentException("Nie znaleziono systemu oceny: " + activeSystemId));

        if (!STATUS_ACTIVE.equals(source.getStatus())) {
            throw new IllegalStateException("Nową wersję roboczą można utworzyć wyłącznie z aktywnej wersji systemu.");
        }

        int nextVersion = systemRepository.findAll().stream()
                .filter(s -> source.getCode().equals(s.getCode()))
                .mapToInt(s -> s.getVersionNumber() != null ? s.getVersionNumber() : 1)
                .max()
                .orElse(1) + 1;

        EvaluationSystem draft = new EvaluationSystem();
        draft.setCode(source.getCode());
        draft.setName(source.getName());
        draft.setDescription(source.getDescription());
        draft.setVersionNumber(nextVersion);
        draft.setStatus(STATUS_DRAFT);
        draft.setActive(false);
        draft = systemRepository.save(draft);

        List<EvaluationArea> sourceAreas = areaRepository.findAllBySystemIdOrderBySortOrderAsc(source.getId());
        for (EvaluationArea srcArea : sourceAreas) {
            EvaluationArea copyArea = new EvaluationArea();
            copyArea.setSystem(draft);
            copyArea.setCode(srcArea.getCode());
            copyArea.setName(srcArea.getName());
            copyArea.setDescription(srcArea.getDescription());
            copyArea.setSortOrder(srcArea.getSortOrder());
            copyArea = areaRepository.save(copyArea);

            List<EvaluationCategory> sourceCategories = categoryRepository.findAllByAreaIdOrderBySortOrderAsc(srcArea.getId());
            for (EvaluationCategory srcCategory : sourceCategories) {
                EvaluationCategory copyCategory = new EvaluationCategory();
                copyCategory.setArea(copyArea);
                copyCategory.setCode(srcCategory.getCode());
                copyCategory.setName(srcCategory.getName());
                copyCategory.setDescription(srcCategory.getDescription());
                copyCategory.setSortOrder(srcCategory.getSortOrder());
                copyCategory = categoryRepository.save(copyCategory);

                List<AchievementType> sourceTypes = achievementTypeRepository.findAllByCategoryId(srcCategory.getId());
                for (AchievementType srcType : sourceTypes) {
                    AchievementType copyType = new AchievementType();
                    copyType.setCategory(copyCategory);
                    copyType.setCode(srcType.getCode());
                    copyType.setName(srcType.getName());
                    copyType.setDescription(srcType.getDescription());
                    copyType.setScoringMode(srcType.getScoringMode());
                    copyType.setPointsValue(srcType.getPointsValue());
                    copyType.setMaxPoints(srcType.getMaxPoints());
                    copyType.setActive(srcType.getActive());
                    achievementTypeRepository.save(copyType);
                }
            }
        }

        List<EvaluationMinimum> sourceMinimums = minimumRepository.findAllBySystemId(source.getId());
        for (EvaluationMinimum srcMin : sourceMinimums) {
            EvaluationMinimum copyMin = new EvaluationMinimum();
            copyMin.setSystem(draft);
            copyMin.setPeriod(srcMin.getPeriod());
            copyMin.setArea(null);
            copyMin.setCategory(null);
            copyMin.setMinPoints(srcMin.getMinPoints());
            copyMin.setDescription(srcMin.getDescription());
            minimumRepository.save(copyMin);
        }

        return draft;
    }

    @Transactional
    public EvaluationSystem activateDraftVersion(Long draftSystemId) {
        EvaluationSystem target = systemRepository.findById(draftSystemId)
                .orElseThrow(() -> new IllegalArgumentException("Nie znaleziono wersji systemu: " + draftSystemId));

        if (!STATUS_DRAFT.equals(target.getStatus())) {
            throw new IllegalStateException("Aktywować można wyłącznie wersję w statusie DRAFT.");
        }

        systemRepository.findAll().stream()
                .filter(s -> target.getCode().equals(s.getCode()))
                .filter(s -> !s.getId().equals(target.getId()))
                .filter(s -> STATUS_ACTIVE.equals(s.getStatus()) || Boolean.TRUE.equals(s.getActive()))
                .forEach(previousActive -> {
                    previousActive.setStatus(STATUS_ARCHIVED);
                    previousActive.setActive(false);
                    systemRepository.save(previousActive);
                });

        target.setStatus(STATUS_ACTIVE);
        target.setActive(true);
        return systemRepository.save(target);
    }
}