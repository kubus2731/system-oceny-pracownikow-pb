package pl.studenci.systemocenypracownikowpb.controller;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import pl.studenci.systemocenypracownikowpb.dto.UserDto;
import pl.studenci.systemocenypracownikowpb.security.JwtAuthFilter;
import pl.studenci.systemocenypracownikowpb.security.JwtService;
import pl.studenci.systemocenypracownikowpb.service.UserService;

import java.time.LocalDateTime;
import java.util.List;

import static org.mockito.Mockito.when;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.authentication;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(MeController.class)
@AutoConfigureMockMvc(addFilters = false)
class MeControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private UserService userService;

    @MockitoBean
    private JwtAuthFilter jwtAuthFilter;

    @MockitoBean
    private JwtService jwtService;

    @Test
    void shouldReturnCurrentUserWithoutPassword() throws Exception {
        UserDto profile = new UserDto(
                1L,
                "jan.kowalski@pb.edu.pl",
                "Jan",
                "Kowalski",
                "Adiunkt",
                LocalDateTime.of(2026, 2, 1, 10, 0),
                List.of("ROLE_USER"),
                null,
                null
        );

        when(userService.getCurrentUser("jan.kowalski@pb.edu.pl")).thenReturn(profile);

        var auth = new UsernamePasswordAuthenticationToken(
                "jan.kowalski@pb.edu.pl", null, List.of());

        mockMvc.perform(get("/api/me").with(authentication(auth)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.email").value("jan.kowalski@pb.edu.pl"))
                .andExpect(jsonPath("$.position").value("Adiunkt"))
                .andExpect(jsonPath("$.password").doesNotExist());
    }

    @Test
    void shouldReturnSubordinates() throws Exception {
        UserDto subordinate = new UserDto(
                2L,
                "podwladny@pb.edu.pl",
                "Anna",
                "Nowak",
                "Asystent",
                LocalDateTime.of(2026, 2, 2, 10, 0),
                List.of("ROLE_USER"),
                null,
                1L
        );

        when(userService.getSubordinates("przelozony@pb.edu.pl")).thenReturn(List.of(subordinate));

        var auth = new UsernamePasswordAuthenticationToken(
                "przelozony@pb.edu.pl", null, List.of());

        mockMvc.perform(get("/api/me/subordinates").with(authentication(auth)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].email").value("podwladny@pb.edu.pl"))
                .andExpect(jsonPath("$[0].supervisorId").value(1));
    }
}