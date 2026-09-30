package com.shoppingcart.notification.service;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.util.Map;

import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Service;

@Service
public class NotificationTemplateService {

    private final NotificationDelivery notificationDelivery;

    public NotificationTemplateService(
            NotificationDelivery notificationDelivery) {

        this.notificationDelivery = notificationDelivery;
    }

    /**
     * Sends an email using one of the HTML templates.
     */
    public void send(
            String to,
            String subject,
            String templateName,
            Map<String, String> variables) {

        String template = loadTemplate(templateName);

        String html = replaceVariables(template, variables);

        notificationDelivery.deliver(
                to,
                subject,
                html
        );
    }

    /**
     * Loads an HTML template from:
     *
     * src/main/resources/templates/
     */
    private String loadTemplate(String templateName) {

        try {

            ClassPathResource resource =
                    new ClassPathResource(
                            "templates/" + templateName
                    );

            return new String(
                    resource.getInputStream().readAllBytes(),
                    StandardCharsets.UTF_8
            );

        } catch (IOException e) {

            throw new IllegalStateException(
                    "Unable to load email template: "
                            + templateName,
                    e
            );
        }
    }

    /**
     * Replaces placeholders such as:
     *
     * {{customerName}}
     * {{orderId}}
     * {{totalAmount}}
     */
    private String replaceVariables(
            String template,
            Map<String, String> variables) {

        String result = template;

        for (Map.Entry<String, String> entry
                : variables.entrySet()) {

            String placeholder =
                    "{{" + entry.getKey() + "}}";

            String value =
                    escapeHtml(entry.getValue());

            result = result.replace(
                    placeholder,
                    value
            );
        }

        return result;
    }

    /**
     * Prevents user-controlled values from being interpreted
     * as HTML.
     */
    private String escapeHtml(String value) {

        if (value == null) {
            return "";
        }

        return value
                .replace("&", "&amp;")
                .replace("<", "&lt;")
                .replace(">", "&gt;")
                .replace("\"", "&quot;")
                .replace("'", "&#39;");
    }
}