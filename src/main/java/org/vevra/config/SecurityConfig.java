package org.vevra.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;

@Configuration
@EnableWebSecurity
public class SecurityConfig {

    @Bean
    public BCryptPasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder(12);
    }

    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        http
            .authorizeHttpRequests(auth -> auth
                // Static resources
                .requestMatchers(
                    "/*.css", "/*.js", "/*.png", "/*.jpg", "/*.jpeg", "/*.ico",
                    "/css/**", "/js/**", "/images/**", "/webjars/**"
                ).permitAll()
                // Public pages (GET)
                .requestMatchers(HttpMethod.GET,
                    "/", "/products/**", "/about", "/process", "/contact", "/quote",
                    "/error", "/admin/login"
                ).permitAll()
                // Public form submissions (POST)
                .requestMatchers(HttpMethod.POST, "/quote", "/contact").permitAll()
                // Admin area
                .requestMatchers("/admin/**").hasRole("ADMIN")
                // Everything else requires authentication
                .anyRequest().authenticated()
            )
            .formLogin(form -> form
                .loginPage("/admin/login")
                .loginProcessingUrl("/admin/login")
                .defaultSuccessUrl("/admin/dashboard", true)
                .failureUrl("/admin/login?error")
                .permitAll()
            )
            .logout(logout -> logout
                .logoutUrl("/admin/logout")
                .logoutSuccessUrl("/admin/login?logout")
                .invalidateHttpSession(true)
                .deleteCookies("JSESSIONID")
            )
            .sessionManagement(session -> session
                .sessionFixation(fix -> fix.migrateSession())
            );

        return http.build();
    }
}
