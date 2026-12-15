package pl.studenci.systemocenypracownikowpb.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;

@Entity
@Table(
    name = "achievement_types",
    uniqueConstraints = @UniqueConstraint(name = "uq_achievement_type_category_code", columnNames = {"category_id", "code"})
)
@Getter
@Setter
@NoArgsConstructor
public class AchievementType {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "category_id", nullable = false)
    private EvaluationCategory category;

    @Column(nullable = false, length = 100)
    private String code;

    @Column(nullable = false)
    private String name;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(name = "scoring_mode", nullable = false, length = 30)
    private String scoringMode = "FIXED";

    @Column(name = "points_value", nullable = false, precision = 10, scale = 2)
    private BigDecimal pointsValue = BigDecimal.ZERO;

    @Column(name = "max_points", precision = 10, scale = 2)
    private BigDecimal maxPoints;

    @Column(nullable = false)
    private Boolean active = true;
}