package pl.studenci.systemocenypracownikowpb.controller;

import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import pl.studenci.systemocenypracownikowpb.dto.UserDto;
import pl.studenci.systemocenypracownikowpb.service.UserService;

import java.util.List;

@RestController
@RequestMapping("/api/me")
public class MeController {

    private final UserService userService;

    public MeController(UserService userService) {
        this.userService = userService;
    }

    @GetMapping
    public UserDto getMe(Authentication authentication) {
        return userService.getCurrentUser(authentication.getName());
    }

    @GetMapping("/subordinates")
    public List<UserDto> getSubordinates(Authentication authentication) {
        return userService.getSubordinates(authentication.getName());
    }
}