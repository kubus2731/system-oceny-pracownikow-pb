package pl.studenci.systemocenypracownikowpb.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(
    name = "evaluation_period_systems",
    uniqueConstraints = @UniqueConstraint(name = "uq_period_system", columnNames = {"period_id", "system_id"})
)
@Getter
@Setter
@NoArgsConstructor
public class EvaluationPeriodSystem {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "period_id", nullable = false)
    private EvaluationPeriod period;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "system_id", nullable = false)
    private EvaluationSystem system;

    @Column(nullable = false)
    private Boolean active = true;
}