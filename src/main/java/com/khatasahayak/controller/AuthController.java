package com.khatasahayak.controller;

import com.khatasahayak.dto.RegisterRequest;
import com.khatasahayak.service.UserService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.validation.BindingResult;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.mvc.support.RedirectAttributes;

import java.math.BigDecimal;
import java.util.Map;

@Controller
public class AuthController {

    private final UserService userService;

    public AuthController(UserService userService) {
        this.userService = userService;
    }

    @PostMapping("/register")
    public String handleRegister(
            @Valid @ModelAttribute("registerRequest") RegisterRequest req,
            BindingResult bindingResult,
            Model model,
            RedirectAttributes ra
    ) {
        if (bindingResult.hasErrors()) {
            return "register";
        }
        try {
            userService.registerUser(req);
            ra.addFlashAttribute("successMessage", "Registration successful! Sign in with your email and password.");
            return "redirect:/login";
        } catch (IllegalArgumentException ex) {
            model.addAttribute("errorMessage", ex.getMessage());
            return "register";
        }
    }

    @PostMapping("/forgot-password")
    public String handleForgotPassword(
            @RequestParam String email,
            Model model
    ) {
        try {
            String token = userService.generatePasswordResetToken(email);
            model.addAttribute("resetToken", token);
            model.addAttribute("resetEmail", email.trim().toLowerCase());
            model.addAttribute("successMessage", "Password reset token generated in MySQL (valid for 30 minutes).");
            return "forgot-password";
        } catch (IllegalArgumentException ex) {
            model.addAttribute("errorMessage", ex.getMessage());
            return "forgot-password";
        }
    }

    @PostMapping("/reset-password")
    public String handleResetPassword(
            @RequestParam String token,
            @RequestParam String newPassword,
            @RequestParam String confirmPassword,
            Model model,
            RedirectAttributes ra
    ) {
        if (!newPassword.equals(confirmPassword)) {
            model.addAttribute("token", token);
            model.addAttribute("errorMessage", "Passwords do not match.");
            return "reset-password";
        }
        try {
            userService.resetPassword(token, newPassword);
            ra.addFlashAttribute("successMessage", "Password updated successfully! Sign in with your new password.");
            return "redirect:/login";
        } catch (IllegalArgumentException ex) {
            model.addAttribute("token", token);
            model.addAttribute("errorMessage", ex.getMessage());
            return "reset-password";
        }
    }

    @PostMapping("/profile/update")
    public String updateProfile(
            Authentication auth,
            @RequestParam String ownerName,
            @RequestParam String businessName,
            @RequestParam String businessType,
            @RequestParam String location,
            @RequestParam Integer yearsOperating,
            @RequestParam BigDecimal monthlyAvgIncome,
            @RequestParam BigDecimal monthlyAvgExpense,
            @RequestParam BigDecimal existingLoansMonthlyEmi,
            @RequestParam BigDecimal requestedAmount,
            @RequestParam String loanPurpose,
            @RequestParam String genderCategory,
            RedirectAttributes ra
    ) {
        userService.updateBusinessProfile(
                auth.getName(), ownerName, businessName, businessType, location,
                yearsOperating, monthlyAvgIncome, monthlyAvgExpense, existingLoansMonthlyEmi,
                requestedAmount, loanPurpose, genderCategory
        );
        ra.addFlashAttribute("successMessage", "Business profile updated successfully.");
        return "redirect:/dashboard?tab=overview";
    }

    @PostMapping("/api/language")
    @ResponseBody
    public ResponseEntity<Map<String, String>> updateLanguage(
            Authentication auth,
            @RequestBody Map<String, String> payload
    ) {
        String lang = payload.getOrDefault("language", "en");
        userService.updatePreferredLanguage(auth.getName(), lang);
        return ResponseEntity.ok(Map.of("language", lang));
    }
}
