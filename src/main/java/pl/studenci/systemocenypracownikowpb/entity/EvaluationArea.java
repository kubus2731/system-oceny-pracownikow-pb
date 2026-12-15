package pl.studenci.systemocenypracownikowpb.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.ArrayList;
import java.util.List;

@Entity
@Table(
    name = "evaluation_areas",
    uniqueConstraints = @UniqueConstraint(name = "uq_evaluation_area_system_code", columnNames = {"system_id", "code"})
)
@Getter
@Setter
@NoArgsConstructor
public class EvaluationArea {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "system_id", nullable = false)
    private EvaluationSystem system;

    @Column(nullable = false, length = 100)
    private String code;

    @Column(nullable = false)
    private String name;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(name = "sort_order", nullable = false)
    private Integer sortOrder = 0;

    @OneToMany(mappedBy = "area", fetch = FetchType.LAZY)
    private List<EvaluationCategory> categories = new ArrayList<>();
}