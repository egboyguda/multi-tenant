# ============================================
# Backend Dockerfile - Spring Boot 4 + Java 17
# Multi-stage build for smaller image
# ============================================

# --- Stage 1: Build ---
FROM eclipse-temurin:17-jdk AS build
WORKDIR /app

# Copy Maven wrapper and config
COPY .mvn/ .mvn/
COPY mvnw pom.xml ./

# Make mvnw executable and convert line endings (in case of Windows CRLF)
RUN sed -i 's/\r$//' mvnw && chmod +x mvnw

# Download dependencies first (cached layer)
RUN ./mvnw dependency:resolve -B

# Copy source code
COPY src/ src/

# Build the application (skip tests for faster build)
RUN ./mvnw package -DskipTests -B

# --- Stage 2: Runtime ---
FROM eclipse-temurin:17-jre
WORKDIR /app

# Create uploads directory
RUN mkdir -p /app/uploads

# Copy the built JAR from stage 1
COPY --from=build /app/target/*.jar app.jar

# Copy seed data uploads (if any exist)
COPY uploads/ /app/uploads/

# Expose port
EXPOSE 8080

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=60s --retries=5 \
  CMD curl -f http://localhost:8080/api/food || exit 1

# Start application
ENTRYPOINT ["java", "-jar", "app.jar"]
