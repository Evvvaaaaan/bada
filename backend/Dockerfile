# Render 배포용 이미지. Render 설정: Root Directory = backend, Runtime = Docker
FROM eclipse-temurin:17-jdk AS build
WORKDIR /app
COPY gradlew settings.gradle build.gradle ./
COPY gradle gradle
RUN chmod +x gradlew && ./gradlew dependencies --no-daemon > /dev/null
COPY src src
RUN ./gradlew bootJar -x test --no-daemon

FROM eclipse-temurin:17-jre
WORKDIR /app
COPY --from=build /app/build/libs/*.jar app.jar
# Render가 PORT 환경변수를 넣어 주고, application.yml이 server.port로 읽는다.
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "app.jar"]
