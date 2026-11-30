package pl.studenci.systemocenypracownikowpb.controller;

import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.transaction.annotation.Transactional;
import pl.studenci.systemocenypracownikowpb.entity.User;
import pl.studenci.systemocenypracownikowpb.repository.FacultyRepository;
import pl.studenci.systemocenypracownikowpb.repository.RoleRepository;
import pl.studenci.systemocenypracownikowpb.repository.UserRepository;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@Transactional // każdy test jest wycofywany, więc baza zostaje czysta
class AdminUserControllerTest {

    private static final String BASE_URL = "/api/admin/users";
    private static final String ROLES_MANAGER = "{\"roles\":[\"ROLE_MANAGER\"]}";

    @Autowired
    private MockMvc mockMvc;
    @Autowired
    private UserRepository userRepository;
    @Autowired
    private RoleRepository roleRepository;
    @Autowired
    private FacultyRepository facultyRepository;
    @PersistenceContext
    private EntityManager entityManager;

    private User pracownik;
    private User przelozony;

    @BeforeEach
    void setUp() {
        pracownik = zapiszUzytkownika("pracownik.test@uczelnia.edu.pl", "ROLE_EMPLOYEE");
        przelozony = zapiszUzytkownika("przelozony.test@uczelnia.edu.pl", "ROLE_MANAGER");
    }

    // dostęp (tylko ADMIN)

    @Test
    void niezalogowanyDostaje401() throws Exception {
        mockMvc.perform(get(BASE_URL)).andExpect(status().isUnauthorized());
    }

    @Test
    @WithMockUser(roles = "EMPLOYEE")
    void pracownikNieMaDostepuDoListy() throws Exception {
        mockMvc.perform(get(BASE_URL)).andExpect(status().isForbidden());
    }

    @Test
    @WithMockUser(roles = "MANAGER")
    void przelozonyNieMaDostepuDoListy() throws Exception {
        mockMvc.perform(get(BASE_URL)).andExpect(status().isForbidden());
    }

    @Test
    @WithMockUser(roles = "EMPLOYEE")
    void pracownikNieMozeEdytowacUzytkownikow() throws Exception {
        wykonajPut(url(pracownik, "roles"), ROLES_MANAGER).andExpect(status().isForbidden());
        wykonajPut(url(pracownik, "supervisor"), supervisorJson(null)).andExpect(status().isForbidden());
        wykonajPut(url(pracownik, "faculty"), facultyJson(null)).andExpect(status().isForbidden());
    }

    // GET /api/admin/users

    @Test
    @WithMockUser(roles = "ADMIN")
    void adminWidziListeUzytkownikowBezHasel() throws Exception {
        mockMvc.perform(get(BASE_URL))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[?(@.email=='pracownik.test@uczelnia.edu.pl')]").exists())
                .andExpect(jsonPath("$[*].password").doesNotExist());
    }

    // PUT .../roles

    @Test
    @WithMockUser(roles = "ADMIN")
    void adminZmieniaRoleUzytkownika() throws Exception {
        wykonajPut(url(pracownik, "roles"), ROLES_MANAGER)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.roles.length()").value(1))
                .andExpect(jsonPath("$.roles[0]").value("ROLE_MANAGER"))
                .andExpect(jsonPath("$.password").doesNotExist());
    }

    @Test
    @WithMockUser(roles = "ADMIN")
    void nieznanaRolaZwraca400() throws Exception {
        wykonajPut(url(pracownik, "roles"), "{\"roles\":[\"ROLE_NIE_ISTNIEJE\"]}")
                .andExpect(status().isBadRequest());
    }

    @Test
    @WithMockUser(roles = "ADMIN")
    void pustaListaRolZwraca400() throws Exception {
        wykonajPut(url(pracownik, "roles"), "{\"roles\":[]}")
                .andExpect(status().isBadRequest());
    }

    @Test
    @WithMockUser(roles = "ADMIN")
    void zmianaRolNieistniejacemuUzytkownikowiZwraca404() throws Exception {
        wykonajPut(BASE_URL + "/999999/roles", ROLES_MANAGER)
                .andExpect(status().isNotFound());
    }

    // PUT .../supervisor

    @Test
    @WithMockUser(roles = "ADMIN")
    void adminPrzypisujePrzelozonego() throws Exception {
        wykonajPut(url(pracownik, "supervisor"), supervisorJson(przelozony.getId()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.supervisorId").value(przelozony.getId().intValue()));
    }

    @Test
    @WithMockUser(roles = "ADMIN")
    void adminUsuwaPrzelozonego() throws Exception {
        wykonajPut(url(pracownik, "supervisor"), supervisorJson(przelozony.getId()))
                .andExpect(status().isOk());

        wykonajPut(url(pracownik, "supervisor"), supervisorJson(null))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.supervisorId").doesNotExist());
    }

    @Test
    @WithMockUser(roles = "ADMIN")
    void uzytkownikNieMozeBycWlasnymPrzelozonym() throws Exception {
        wykonajPut(url(pracownik, "supervisor"), supervisorJson(pracownik.getId()))
                .andExpect(status().isBadRequest());
    }

    @Test
    @WithMockUser(roles = "ADMIN")
    void cyklWHierarchiiPrzelozonychZwraca400() throws Exception {
        wykonajPut(url(pracownik, "supervisor"), supervisorJson(przelozony.getId()))
                .andExpect(status().isOk());

        wykonajPut(url(przelozony, "supervisor"), supervisorJson(pracownik.getId()))
                .andExpect(status().isBadRequest());
    }

    @Test
    @WithMockUser(roles = "ADMIN")
    void nieistniejacyPrzelozonyZwraca400() throws Exception {
        wykonajPut(url(pracownik, "supervisor"), supervisorJson(999999L))
                .andExpect(status().isBadRequest());
    }

    //  PUT .../faculty

    @Test
    @WithMockUser(roles = "ADMIN")
    void adminPrzypisujeJednostke() throws Exception {
        wykonajPut(url(pracownik, "faculty"), facultyJson(idWydzialuWI()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.faculty.code").value("WI"));
    }

    @Test
    @WithMockUser(roles = "ADMIN")
    void adminUsuwaJednostke() throws Exception {
        wykonajPut(url(pracownik, "faculty"), facultyJson(idWydzialuWI()))
                .andExpect(status().isOk());

        wykonajPut(url(pracownik, "faculty"), facultyJson(null))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.faculty").doesNotExist());
    }

    @Test
    @WithMockUser(roles = "ADMIN")
    void nieistniejacaJednostkaZwraca400() throws Exception {
        wykonajPut(url(pracownik, "faculty"), facultyJson(999999L))
                .andExpect(status().isBadRequest());
    }

    // relacja LAZY (faculty)

    @Test
    @WithMockUser(roles = "ADMIN")
    void odpowiedzZawieraLeniwyWydzialBezBleduSerializacji() throws Exception {
        wykonajPut(url(pracownik, "faculty"), facultyJson(idWydzialuWI()))
                .andExpect(status().isOk());
        entityManager.flush();
        entityManager.clear(); // użytkownik wczyta się ponownie, a wydział jako leniwy proxy

        wykonajPut(url(pracownik, "roles"), ROLES_MANAGER)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.faculty.code").value("WI"));
    }

    // pomocnicze

    private User zapiszUzytkownika(String email, String roleName) {
        User user = new User();
        user.setEmail(email);
        user.setPassword("nieuzywane"); // te konta nigdy się nie logują
        user.setFirstName("Test");
        user.setLastName("Uzytkownik");
        user.getRoles().add(roleRepository.findByName(roleName).orElseThrow());
        return userRepository.save(user);
    }

    private Long idWydzialuWI() {
        return facultyRepository.findByCode("WI").orElseThrow().getId();
    }

    private String url(User user, String sciezka) {
        return BASE_URL + "/" + user.getId() + "/" + sciezka;
    }

    private static String supervisorJson(Long id) {
        return "{\"supervisorId\":" + id + "}"; // dla null powstaje {"supervisorId":null}
    }

    private static String facultyJson(Long id) {
        return "{\"facultyId\":" + id + "}";
    }

    private ResultActions wykonajPut(String url, String json) throws Exception {
        return mockMvc.perform(put(url)
                .contentType(MediaType.APPLICATION_JSON)
                .content(json));
    }
}
