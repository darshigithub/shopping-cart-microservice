package com.shoppingcart.gateway;

import static org.assertj.core.api.Assertions.assertThat;

import java.time.Instant;
import java.util.List;
import com.shoppingcart.gateway.config.JwtKeyFactory;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webtestclient.autoconfigure.AutoConfigureWebTestClient;
import org.springframework.http.HttpHeaders;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.JwsHeader;
import org.springframework.security.oauth2.jwt.JwtClaimsSet;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.JwtEncoderParameters;
import org.springframework.security.oauth2.jwt.NimbusJwtEncoder;
import org.springframework.test.web.reactive.server.WebTestClient;

@SpringBootTest(
        webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT,
        properties = {
            "app.jwt.secret=test-jwt-secret-that-is-at-least-thirty-two-bytes-long",
            "app.jwt.issuer=shopping-cart-test",
            "USER_SERVICE_URL=http://127.0.0.1:65531"
        })
@AutoConfigureWebTestClient(timeout = "PT15S")
class GatewaySecurityIntegrationTests {

    @Autowired
    private WebTestClient webTestClient;

    @Test
    void healthAndAuthenticationRoutesArePublic() {
        webTestClient.get().uri("/actuator/health")
                .exchange()
                .expectStatus().isOk();

        webTestClient.post().uri("/api/auth/login")
                .header(HttpHeaders.CONTENT_TYPE, "application/json")
                .bodyValue("{\"email\":\"a@example.com\",\"password\":\"password\"}")
                .exchange()
                .expectStatus().is5xxServerError();
    }

    @Test
    void protectedRouteRejectsMissingAndInvalidTokensWithStructuredErrors() {
        webTestClient.get().uri("/api/users/1")
                .exchange()
                .expectStatus().isUnauthorized()
                .expectBody()
                .jsonPath("$.error").isEqualTo("UNAUTHORIZED")
                .jsonPath("$.path").isEqualTo("/api/users/1");

        webTestClient.get().uri("/api/users/1")
                .headers(headers -> headers.setBearerAuth("not-a-jwt"))
                .exchange()
                .expectStatus().isUnauthorized()
                .expectBody()
                .jsonPath("$.error").isEqualTo("UNAUTHORIZED");
    }

    @Test
    void validTokenPassesGatewayAuthenticationAndReachesRoutingLayer() {
        String token = issueToken();
        int status = webTestClient.get().uri("/api/users/1")
                .headers(headers -> headers.setBearerAuth(token))
                .exchange()
                .returnResult(String.class)
                .getStatus()
                .value();
        assertThat(status).isNotEqualTo(401).isGreaterThanOrEqualTo(500);
    }

    private String issueToken() {
        JwtEncoder jwtEncoder = NimbusJwtEncoder
                .withSecretKey(JwtKeyFactory.from("test-jwt-secret-that-is-at-least-thirty-two-bytes-long"))
                .algorithm(MacAlgorithm.HS256)
                .build();
        Instant now = Instant.now();
        JwtClaimsSet claims = JwtClaimsSet.builder()
                .issuer("shopping-cart-test")
                .issuedAt(now)
                .expiresAt(now.plusSeconds(300))
                .subject("1")
                .claim("email", "customer@example.com")
                .claim("roles", List.of("ROLE_CUSTOMER"))
                .build();
        return jwtEncoder.encode(JwtEncoderParameters.from(
                        JwsHeader.with(MacAlgorithm.HS256).build(),
                        claims))
                .getTokenValue();
    }
}
