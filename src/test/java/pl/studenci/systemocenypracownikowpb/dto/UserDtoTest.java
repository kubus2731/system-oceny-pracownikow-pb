package pl.studenci.systemocenypracownikowpb.dto;

import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.transaction.annotation.Transactional;
import pl.studenci.systemocenypracownikowpb.entity.User;
import pl.studenci.systemocenypracownikowpb.repository.FacultyRepository;
import pl.studenci.systemocenypracownikowpb.repository.UserRepository;

import java.lang.reflect.RecordComponent;
import java.util.Arrays;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

@SpringBootTest
@Transactional
class UserDtoTest {

    private static final String ADMIN_EMAIL = "admin@uczelnia.edu.pl";

    @Autowired
    private UserRepository userRepository;
    @Autowired
    private FacultyRepository facultyRepository;
    @PersistenceContext
    private EntityManager entityManager;

    @Test
    void userDtoNieMaPolaHasla() {
        boolean maPoleHasla = Arrays.stream(UserDto.class.getRecordComponents())
                .map(RecordComponent::getName)
                .anyMatch(nazwa -> nazwa.toLowerCase().contains("password"));
        assertFalse(maPoleHasla);
    }

    @Test
    void mapowanieObslugujeLeniwyWydzial() {
        User admin = userRepository.findByEmail(ADMIN_EMAIL).orElseThrow();
        admin.setFaculty(facultyRepository.findByCode("WI").orElseThrow());
        entityManager.flush();
        entityManager.clear(); // wydział wczyta się dopiero leniwie

        User zBazy = userRepository.findByEmail(ADMIN_EMAIL).orElseThrow();
        UserDto dto = UserDto.from(zBazy);

        assertEquals("WI", dto.faculty().code());
        assertEquals(ADMIN_EMAIL, dto.email());
        assertTrue(dto.roles().contains("ROLE_ADMIN"));
    }
}