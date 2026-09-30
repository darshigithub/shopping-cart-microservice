package com.shoppingcart.gateway;

import static org.junit.jupiter.api.Assertions.assertNotNull;

import org.junit.jupiter.api.Test;

class ApiGatewayApplicationTests {

    @Test
    void applicationEntryPointExists() {
        assertNotNull(ApiGatewayApplication.class);
    }
}
