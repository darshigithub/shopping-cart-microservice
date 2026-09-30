package com.shoppingcart.gateway.config;

import com.shoppingcart.gateway.exception.ApiError;
import org.springframework.core.io.buffer.DataBuffer;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.security.web.server.ServerAuthenticationEntryPoint;
import org.springframework.security.web.server.authorization.ServerAccessDeniedHandler;
import org.springframework.stereotype.Component;
import reactor.core.publisher.Mono;
import tools.jackson.databind.ObjectMapper;

@Component
public class GatewaySecurityErrorWriter {

    private final ObjectMapper objectMapper;

    public GatewaySecurityErrorWriter(ObjectMapper objectMapper) {
        this.objectMapper = objectMapper;
    }

    public ServerAuthenticationEntryPoint unauthorized() {
        return (exchange, exception) -> write(
                exchange,
                HttpStatus.UNAUTHORIZED,
                "UNAUTHORIZED",
                "The bearer token is missing or invalid");
    }

    public ServerAccessDeniedHandler forbidden() {
        return (exchange, exception) -> write(
                exchange,
                HttpStatus.FORBIDDEN,
                "FORBIDDEN",
                "Access is denied");
    }

    private Mono<Void> write(
            org.springframework.web.server.ServerWebExchange exchange,
            HttpStatus status,
            String error,
            String message) {
        exchange.getResponse().setStatusCode(status);
        exchange.getResponse().getHeaders().setContentType(MediaType.APPLICATION_JSON);
        byte[] bytes = objectMapper.writeValueAsBytes(ApiError.of(
                status.value(),
                error,
                message,
                exchange.getRequest().getPath().value()));
        DataBuffer buffer = exchange.getResponse().bufferFactory().wrap(bytes);
        return exchange.getResponse().writeWith(Mono.just(buffer));
    }
}
