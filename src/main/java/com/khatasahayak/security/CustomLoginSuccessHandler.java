package com.khatasahayak.security;

import com.khatasahayak.entity.LoginHistory;
import com.khatasahayak.entity.User;
import com.khatasahayak.model.LoginStatus;
import com.khatasahayak.repository.LoginHistoryRepository;
import com.khatasahayak.repository.UserRepository;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.security.core.Authentication;
import org.springframework.security.web.authentication.SavedRequestAwareAuthenticationSuccessHandler;
import org.springframework.stereotype.Component;

import java.io.IOException;
import java.time.LocalDate;
import java.time.LocalTime;

@Component
public class CustomLoginSuccessHandler extends SavedRequestAwareAuthenticationSuccessHandler {

    private final LoginHistoryRepository loginHistoryRepository;
    private final UserRepository userRepository;

    public CustomLoginSuccessHandler(LoginHistoryRepository loginHistoryRepository, UserRepository userRepository) {
        this.loginHistoryRepository = loginHistoryRepository;
        this.userRepository = userRepository;
        setDefaultTargetUrl("/dashboard");
        setAlwaysUseDefaultTargetUrl(true);
    }

    @Override
    public void onAuthenticationSuccess(
            HttpServletRequest request,
            HttpServletResponse response,
            Authentication authentication
    ) throws IOException, ServletException {
        String email = authentication.getName().toLowerCase();
        User user = userRepository.findByEmail(email).orElse(null);

        LoginHistory record = new LoginHistory();
        record.setUser(user);
        record.setEmail(email);
        record.setLoginDate(LocalDate.now());
        record.setLoginTime(LocalTime.now());
        record.setLoginStatus(LoginStatus.SUCCESS);
        record.setIpAddress(request.getRemoteAddr());
        record.setSessionId(request.getSession(true).getId());
        loginHistoryRepository.save(record);

        if (user != null && "ADMIN".equalsIgnoreCase(user.getRole())) {
            getRedirectStrategy().sendRedirect(request, response, "/admin/login-history");
            return;
        }
        super.onAuthenticationSuccess(request, response, authentication);
    }
}
