package com.khatasahayak.controller;

import com.khatasahayak.dto.RegisterRequest;
import com.khatasahayak.service.SchemeService;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;

@Controller
public class HomeController {

    private final SchemeService schemeService;

    public HomeController(SchemeService schemeService) {
        this.schemeService = schemeService;
    }

    @GetMapping("/")
    public String home(@RequestParam(value = "lang", defaultValue = "en") String lang, Model model) {
        model.addAttribute("lang", lang);
        model.addAttribute("schemes", schemeService.getAllSchemes());
        return "index";
    }

    @GetMapping("/login")
    public String loginPage(@RequestParam(value = "error", required = false) String error, Model model) {
        model.addAttribute("loginError", error != null);
        return "login";
    }

    @GetMapping("/register")
    public String registerPage(Model model) {
        if (!model.containsAttribute("registerRequest")) {
            model.addAttribute("registerRequest", new RegisterRequest());
        }
        return "register";
    }

    @GetMapping("/forgot-password")
    public String forgotPasswordPage() {
        return "forgot-password";
    }

    @GetMapping("/reset-password")
    public String resetPasswordPage(@RequestParam(value = "token", required = false) String token, Model model) {
        model.addAttribute("token", token != null ? token : "");
        return "reset-password";
    }
}
