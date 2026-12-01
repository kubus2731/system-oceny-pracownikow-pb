package pl.studenci.systemocenypracownikowpb.dto;

import pl.studenci.systemocenypracownikowpb.entity.Role;
import pl.studenci.systemocenypracownikowpb.entity.User;

import java.time.LocalDateTime;
import java.util.List;

public record UserDto(
        Long id,
        String email,
        String firstName,
        String lastName,
        String position,
        LocalDateTime createdAt,
        List<String> roles,
        FacultyDto faculty,
        Long supervisorId
) {

    public static UserDto from(User user) {
        List<String> roleNames = user.getRoles().stream()
                .map(Role::getName)
                .sorted()
                .toList();
        // faculty jest LAZY: getter wywołujemy tylko tutaj, a do JSON-a trafia już zwykły FacultyDto
        FacultyDto faculty = user.getFaculty() == null ? null : FacultyDto.from(user.getFaculty());
        Long supervisorId = user.getSupervisor() == null ? null : user.getSupervisor().getId();

        return new UserDto(
                user.getId(),
                user.getEmail(),
                user.getFirstName(),
                user.getLastName(),
                user.getPosition(),
                user.getCreatedAt(),
                roleNames,
                faculty,
                supervisorId
        );
    }
}