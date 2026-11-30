package pl.studenci.systemocenypracownikowpb.service;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import pl.studenci.systemocenypracownikowpb.dto.UserDto;
import pl.studenci.systemocenypracownikowpb.entity.User;
import pl.studenci.systemocenypracownikowpb.repository.UserRepository;

import java.util.List;

@Service
public class UserService {

    private final UserRepository userRepository;

    public UserService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    @Transactional(readOnly = true)
    public UserDto getCurrentUser(String email) {
        User user = getByEmail(email);
        return UserDto.from(user);
    }

    @Transactional(readOnly = true)
    public List<UserDto> getSubordinates(String email) {
        User supervisor = getByEmail(email);
        return userRepository.findAllBySupervisorIdOrderByIdAsc(supervisor.getId()).stream()
                .map(UserDto::from)
                .toList();
    }

    private User getByEmail(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Nie znaleziono użytkownika: " + email));
    }
}