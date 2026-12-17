package com.khatasahayak.controller;

import com.khatasahayak.entity.LoginHistory;
import com.khatasahayak.entity.User;
import com.khatasahayak.service.UserService;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;

import java.util.List;

@Controller
@RequestMapping("/admin")
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {

    private final UserService userService;

    public AdminController(UserService userService) {
        this.userService = userService;
    }

    @GetMapping("/login-history")
    public String viewLoginHistory(Authentication auth, Model model) {
        User adminUser = userService.getUserByEmail(auth.getName());
        List<LoginHistory> records = userService.getAllLoginHistory();
        long successCount = records.stream().filter(r -> r.getLoginStatus().name().equals("SUCCESS")).count();
        long failedCount = records.stream().filter(r -> r.getLoginStatus().name().equals("FAILED")).count();

        model.addAttribute("adminUser", adminUser);
        model.addAttribute("loginRecords", records);
        model.addAttribute("successCount", successCount);
        model.addAttribute("failedCount", failedCount);
        return "admin-login-history";
    }
}
