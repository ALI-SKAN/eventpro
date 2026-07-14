# ============================================================
#  EventPro – Backend Spring Boot
#  Imagen Docker para desplegar en Render (plan gratuito).
# ============================================================

# ── Etapa 1: COMPILAR con Maven y Java 17 ───────────────────
FROM maven:3.9-eclipse-temurin-17 AS build
WORKDIR /app

# Primero solo el pom: así Docker cachea las dependencias y las
# siguientes compilaciones son mucho más rápidas.
COPY pom.xml .
RUN mvn dependency:go-offline -B

# Ahora el código fuente y el empaquetado (sin tests, para acelerar).
COPY src ./src
RUN mvn clean package -DskipTests -B

# ── Etapa 2: EJECUTAR solo el .jar (imagen liviana) ─────────
FROM eclipse-temurin:17-jre
WORKDIR /app

COPY --from=build /app/target/*.jar app.jar

# Render asigna el puerto en la variable PORT (application.properties ya la lee).
EXPOSE 8080

# -Xmx400m: el plan gratuito de Render tiene 512 MB de RAM.
ENTRYPOINT ["java", "-Xmx400m", "-jar", "app.jar"]
