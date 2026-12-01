package pl.studenci.systemocenypracownikowpb.service;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import pl.studenci.systemocenypracownikowpb.dto.UserDto;
import pl.studenci.systemocenypracownikowpb.entity.Faculty;
import pl.studenci.systemocenypracownikowpb.entity.Role;
import pl.studenci.systemocenypracownikowpb.entity.User;
import pl.studenci.systemocenypracownikowpb.repository.FacultyRepository;
import pl.studenci.systemocenypracownikowpb.repository.RoleRepository;
import pl.studenci.systemocenypracownikowpb.repository.UserRepository;

import java.util.List;
import java.util.Set;
import java.util.TreeSet;

@Service
public class AdminUserService {

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final FacultyRepository facultyRepository;

    public AdminUserService(UserRepository userRepository,
                            RoleRepository roleRepository,
                            FacultyRepository facultyRepository) {
        this.userRepository = userRepository;
        this.roleRepository = roleRepository;
        this.facultyRepository = facultyRepository;
    }

    @Transactional(readOnly = true)
    public List<UserDto> getAllUsers() {
        return userRepository.findAllByOrderByIdAsc().stream()
                .map(UserDto::from)
                .toList();
    }

    @Transactional
    public UserDto updateRoles(Long userId, Set<String> roleNames) {
        User user = findUser(userId);

        List<Role> found = roleRepository.findByNameIn(roleNames);
        if (found.size() != roleNames.size()) {
            Set<String> unknown = new TreeSet<>(roleNames);
            found.forEach(role -> unknown.remove(role.getName()));
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Nieznane role: " + unknown);
        }

        user.getRoles().clear();
        user.getRoles().addAll(found);
        return UserDto.from(userRepository.save(user));
    }

    @Transactional
    public UserDto assignSupervisor(Long userId, Long supervisorId) {
        User user = findUser(userId);

        if (supervisorId == null) {
            user.setSupervisor(null);
        } else {
            User supervisor = userRepository.findById(supervisorId)
                    .orElseThrow(() -> new ResponseStatusException(
                            HttpStatus.BAD_REQUEST, "Nie znaleziono przełożonego o id " + supervisorId));

            // przełożonym nie może być sam użytkownik ani nikt, kto (pośrednio) jest jego podwładnym
            for (User current = supervisor; current != null; current = current.getSupervisor()) {
                if (current.getId().equals(userId)) {
                    throw new ResponseStatusException(
                            HttpStatus.BAD_REQUEST, "Przypisanie utworzyłoby cykl w hierarchii przełożonych");
                }
            }
            user.setSupervisor(supervisor);
        }
        return UserDto.from(userRepository.save(user));
    }

    @Transactional
    public UserDto assignFaculty(Long userId, Long facultyId) {
        User user = findUser(userId);

        Faculty faculty = null;
        if (facultyId != null) {
            faculty = facultyRepository.findById(facultyId)
                    .orElseThrow(() -> new ResponseStatusException(
                            HttpStatus.BAD_REQUEST, "Nie znaleziono jednostki o id " + facultyId));
        }
        user.setFaculty(faculty);
        return UserDto.from(userRepository.save(user));
    }

    private User findUser(Long id) {
        return userRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Nie znaleziono użytkownika o id " + id));
    }
    
}
