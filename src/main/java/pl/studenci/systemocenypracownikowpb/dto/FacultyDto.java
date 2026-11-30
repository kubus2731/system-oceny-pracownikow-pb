package pl.studenci.systemocenypracownikowpb.dto;

import pl.studenci.systemocenypracownikowpb.entity.Faculty;

public record FacultyDto(Long id, String name, String code) {

    public static FacultyDto from(Faculty faculty) {
        return new FacultyDto(faculty.getId(), faculty.getName(), faculty.getCode());
    }
}