# ============================================================
# Etap 1: budowanie aplikacji (Maven + JDK 21)
# ============================================================
FROM maven:3.9-eclipse-temurin-21 AS build
WORKDIR /app

# Najpierw kopiujemy tylko plik pom.xml, aby Docker mógł
# zbuforować warstwę z zależnościami Mavena.
COPY pom.xml .
RUN mvn -B -e dependency:go-offline

# Kopiujemy kod źródłowy i budujemy wykonywalny JAR.
# Testy są pomijane, ponieważ wymagają uruchomionej bazy danych.
COPY src ./src
RUN mvn -B -e clean package -DskipTests

# ============================================================
# Etap 2: obraz uruchomieniowy (tylko JRE 21)
# ============================================================
FROM eclipse-temurin:21-jre AS runtime
WORKDIR /app

# Aplikacja działa jako użytkownik bez uprawnień root.
RUN groupadd -r spring && useradd -r -g spring spring
USER spring:spring

COPY --from=build /app/target/*.jar app.jar

EXPOSE 8080

ENTRYPOINT ["java", "-jar", "app.jar"]
