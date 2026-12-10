FROM eclipse-temurin:21-jdk AS build
WORKDIR /app
COPY .mvn .mvn
COPY mvnw pom.xml ./
RUN ./mvnw -B -q dependency:go-offline
COPY src src
RUN ./mvnw -B -q package -DskipTests

FROM eclipse-temurin:21-jre
RUN groupadd --system cefisi && useradd --system --gid cefisi cefisi
WORKDIR /app
RUN mkdir -p /data/storage && chown cefisi:cefisi /data/storage
ENV APP_STORAGE_PATH=/data/storage
COPY --from=build /app/target/*.jar app.jar
USER cefisi
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "app.jar"]
