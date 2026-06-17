package com.pdfsign.backend.service;

import com.pdfsign.backend.config.AppProperties;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
@Slf4j
public class MailService {

    private final AppProperties appProperties;
    private final JavaMailSender javaMailSender;

    public boolean sendSigningLink(String recipientEmail, String documentTitle, String signingUrl) {
        if (!appProperties.mail().enabled()) {
            log.info("Mail disabled. Public signing link for {}: {}", recipientEmail, signingUrl);
            return false;
        }

        SimpleMailMessage message = new SimpleMailMessage();
        message.setFrom(appProperties.mail().fromAddress());
        message.setTo(recipientEmail);
        message.setSubject("PdfSign signature request: " + documentTitle);
        message.setText("You have been requested to sign \"" + documentTitle + "\".\n\nOpen the link: " + signingUrl);
        javaMailSender.send(message);
        return true;
    }
}

