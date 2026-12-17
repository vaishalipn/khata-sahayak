package com.khatasahayak.security;

import com.khatasahayak.repository.LoginHistoryRepository;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.security.core.Authentication;
import org.springframework.security.web.authentication.logout.SimpleUrlLogoutSuccessHandler;
import org.springframework.stereotype.Component;

import java.io.IOException;
import java.time.LocalDateTime;

@Component
public class CustomLogoutSuccessHandler extends SimpleUrlLogoutSuccessHandler {

    private final LoginHistoryRepository loginHistoryRepository;

    public CustomLogoutSuccessHandler(LoginHistoryRepository loginHistoryRepository) {
        this.loginHistoryRepository = loginHistoryRepository;
        setDefaultTargetUrl("/?logout=true");
    }

    @Override
    public void onLogoutSuccess(
            HttpServletRequest request,
            HttpServletResponse response,
            Authentication authentication
    ) throws IOException, ServletException {
        if (authentication != null) {
            String sessionId = request.getRequestedSessionId();
            var match = sessionId != null
                    ? loginHistoryRepository.findFirstBySessionIdAndLogoutTimeIsNullOrderByCreatedAtDesc(sessionId)
                    : java.util.Optional.<com.khatasahayak.entity.LoginHistory>empty();

            if (match.isEmpty()) {
                match = loginHistoryRepository.findFirstByEmailAndLogoutTimeIsNullOrderByCreatedAtDesc(
                        authentication.getName().toLowerCase());
            }
            match.ifPresent(record -> {
                record.setLogoutTime(LocalDateTime.now());
                loginHistoryRepository.save(record);
            });
        }
        super.onLogoutSuccess(request, response, authentication);
    }
}
