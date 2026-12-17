package com.khatasahayak.security;

import com.khatasahayak.entity.LoginHistory;
import com.khatasahayak.entity.User;
import com.khatasahayak.model.LoginStatus;
import com.khatasahayak.repository.LoginHistoryRepository;
import com.khatasahayak.repository.UserRepository;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.web.authentication.SimpleUrlAuthenticationFailureHandler;
import org.springframework.stereotype.Component;

import java.io.IOException;
import java.time.LocalDate;
import java.time.LocalTime;

@Component
public class CustomLoginFailureHandler extends SimpleUrlAuthenticationFailureHandler {

    private final LoginHistoryRepository loginHistoryRepository;
    private final UserRepository userRepository;

    public CustomLoginFailureHandler(LoginHistoryRepository loginHistoryRepository, UserRepository userRepository) {
        this.loginHistoryRepository = loginHistoryRepository;
        this.userRepository = userRepository;
        setDefaultFailureUrl("/login?error=true");
    }

    @Override
    public void onAuthenticationFailure(
            HttpServletRequest request,
            HttpServletResponse response,
            AuthenticationException exception
    ) throws IOException, ServletException {
        String rawUsername = request.getParameter("username");
        String email = rawUsername != null ? rawUsername.trim().toLowerCase() : "unknown";
        User user = userRepository.findByEmail(email).orElse(null);

        LoginHistory record = new LoginHistory();
        record.setUser(user);
        record.setEmail(email);
        record.setLoginDate(LocalDate.now());
        record.setLoginTime(LocalTime.now());
        record.setLoginStatus(LoginStatus.FAILED);
        record.setIpAddress(request.getRemoteAddr());
        loginHistoryRepository.save(record);

        super.onAuthenticationFailure(request, response, exception);
    }
}
