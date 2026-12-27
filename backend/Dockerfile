# Build the Quarkus application, then run it as a JVM container image.
# Usage:
#   docker build -t integra-service .
#   docker run --rm -p 8080:8080 integra-service

FROM maven:3.9-eclipse-temurin-25 AS build
WORKDIR /workspace

COPY pom.xml .
COPY src ./src

RUN mvn -B -DskipTests package

FROM eclipse-temurin:25-jre
WORKDIR /work

RUN useradd --system --uid 1001 --create-home quarkus
COPY --from=build --chown=quarkus:quarkus /workspace/target/quarkus-app/lib/ /work/lib/
COPY --from=build --chown=quarkus:quarkus /workspace/target/quarkus-app/*.jar /work/
COPY --from=build --chown=quarkus:quarkus /workspace/target/quarkus-app/app/ /work/app/
COPY --from=build --chown=quarkus:quarkus /workspace/target/quarkus-app/quarkus/ /work/quarkus/

USER quarkus
EXPOSE 8080

ENV JAVA_OPTS_APPEND="-Dquarkus.http.host=0.0.0.0 -Djava.util.logging.manager=org.jboss.logmanager.LogManager"

ENTRYPOINT ["sh", "-c", "exec java $JAVA_OPTS_APPEND $JAVA_OPTS -jar /work/quarkus-run.jar"]
