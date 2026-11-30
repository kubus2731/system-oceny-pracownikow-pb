package pl.studenci.systemocenypracownikowpb.config;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.test.web.servlet.MockMvc;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
class OpenApiDocsTest {

    @Autowired
    private MockMvc mockMvc;

    @Test
    void swaggerUiJestDostepneBezLogowania() throws Exception {
        // springdoc przekierowuje /swagger-ui.html na /swagger-ui/index.html
        mockMvc.perform(get("/swagger-ui.html"))
                .andExpect(status().is3xxRedirection());
    }

    @Test
    void specyfikacjaOpenApiJestDostepnaBezLogowania() throws Exception {
        mockMvc.perform(get("/v3/api-docs"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.paths['/api/auth/login']").exists())
                .andExpect(jsonPath("$.components.securitySchemes.bearerAuth.scheme").value("bearer"));
    }

    @Test
    void zwykleEndpointyNadalWymagajaLogowania() throws Exception {
        mockMvc.perform(get("/api/faculties"))
                .andExpect(status().isUnauthorized());
    }

    // Dodać dopiero, kiedy issue #13 będzie już w main:
    // @Test
    // void specyfikacjaZawieraEndpointyAdministratora() throws Exception {
    //     mockMvc.perform(get("/v3/api-docs"))
    //             .andExpect(jsonPath("$.paths['/api/admin/users']").exists())
    //             .andExpect(jsonPath("$.paths['/api/admin/users/{id}/roles']").exists())
    //             .andExpect(jsonPath("$.paths['/api/admin/users/{id}/supervisor']").exists())
    //             .andExpect(jsonPath("$.paths['/api/admin/users/{id}/faculty']").exists());
    // }
}