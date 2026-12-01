package pl.studenci.systemocenypracownikowpb.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import pl.studenci.systemocenypracownikowpb.entity.User;
import org.springframework.data.jpa.repository.EntityGraph;

import java.util.List;
import java.util.Optional;

@Repository
public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByEmail(String email);

    @EntityGraph(attributePaths = {"roles", "faculty", "supervisor"})
    List<User> findAllByOrderByIdAsc();

    @EntityGraph(attributePaths = {"roles", "faculty", "supervisor"})
    List<User> findAllBySupervisorIdOrderByIdAsc(Long supervisorId);
}
