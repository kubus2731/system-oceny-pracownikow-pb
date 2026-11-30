package pl.studenci.systemocenypracownikowpb.controller;

import jakarta.validation.Valid;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import pl.studenci.systemocenypracownikowpb.dto.AssignFacultyRequest;
import pl.studenci.systemocenypracownikowpb.dto.AssignSupervisorRequest;
import pl.studenci.systemocenypracownikowpb.dto.UpdateUserRolesRequest;
import pl.studenci.systemocenypracownikowpb.dto.UserDto;
import pl.studenci.systemocenypracownikowpb.service.AdminUserService;

import java.util.List;

@RestController
@RequestMapping("/api/admin/users")
@PreAuthorize("hasRole('ADMIN')")
public class AdminUserController {

    private final AdminUserService adminUserService;

    public AdminUserController(AdminUserService adminUserService) {
        this.adminUserService = adminUserService;
    }

    @GetMapping
    public List<UserDto> getUsers() {
        return adminUserService.getAllUsers();
    }

    @PutMapping("/{id}/roles")
    public UserDto updateRoles(@PathVariable Long id, @Valid @RequestBody UpdateUserRolesRequest request) {
        return adminUserService.updateRoles(id, request.roles());
    }

    @PutMapping("/{id}/supervisor")
    public UserDto assignSupervisor(@PathVariable Long id, @RequestBody AssignSupervisorRequest request) {
        return adminUserService.assignSupervisor(id, request.supervisorId());
    }

    @PutMapping("/{id}/faculty")
    public UserDto assignFaculty(@PathVariable Long id, @RequestBody AssignFacultyRequest request) {
        return adminUserService.assignFaculty(id, request.facultyId());
    }
}