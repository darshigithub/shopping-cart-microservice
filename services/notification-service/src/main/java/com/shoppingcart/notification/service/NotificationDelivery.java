package com.shoppingcart.notification.service;

import jakarta.mail.internet.MimeMessage;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;

@Service
public class NotificationDelivery {

    private static final Logger log =
            LoggerFactory.getLogger(NotificationDelivery.class);

    private final ObjectProvider<JavaMailSender> sender;
    private final boolean enabled;
    private final String from;

    public NotificationDelivery(
            ObjectProvider<JavaMailSender> sender,
            @Value("${notification.smtp-enabled:false}") boolean enabled,
            @Value("${notification.mail.from}") String from) {

        this.sender = sender;
        this.enabled = enabled;
        this.from = from;
    }

    /**
     * Sends an HTML email.
     *
     * @param to recipient email address
     * @param subject email subject
     * @param htmlBody HTML email content
     */
    public void deliver(
            String to,
            String subject,
            String htmlBody) {

        JavaMailSender mailSender = sender.getIfAvailable();

        /*
         * SMTP disabled or JavaMailSender unavailable.
         * For the POC, log the notification instead of failing.
         */
        if (!enabled || mailSender == null) {

            log.info(
                    "Notification fallback recipient={} subject={} body={}",
                    to,
                    subject,
                    htmlBody
            );

            return;
        }

        try {

            MimeMessage message =
                    mailSender.createMimeMessage();

            MimeMessageHelper helper =
                    new MimeMessageHelper(
                            message,
                            false,
                            "UTF-8"
                    );

            helper.setFrom(from);
            helper.setTo(to);
            helper.setSubject(subject);

            /*
             * true = HTML email
             */
            helper.setText(htmlBody, true);

            mailSender.send(message);

            log.info(
                    "Notification sent recipient={} subject={}",
                    to,
                    subject
            );

        } catch (Exception e) {

            log.error(
                    "Notification delivery failed recipient={} subject={}",
                    to,
                    subject,
                    e
            );
        }
    }
}