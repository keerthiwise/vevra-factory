package org.vevra.security;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.ArrayDeque;
import java.util.Deque;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;

/**
 * IP-based rate limiter for high-risk POST endpoints.
 * Uses an in-memory sliding-window counter — no extra dependencies.
 *
 * Limits (per client IP):
 *   POST /quote, /contact  — 5 requests per 60 s
 *   POST /admin/login       — 5 requests per 15 min (900 s)
 *
 * X-Forwarded-For is trusted only when the direct TCP peer is on
 * localhost or a private RFC-1918 range (i.e., behind a known proxy).
 */
@Component
@Order(10)
public class RateLimitFilter extends OncePerRequestFilter {

    private record Limit(String path, int max, long windowMs) {}

    private static final List<Limit> LIMITS = List.of(
            new Limit("/quote",       5,  60_000L),
            new Limit("/contact",     5,  60_000L),
            new Limit("/admin/login", 5, 900_000L)
    );

    // Prefixes whose direct-connection IPs we consider a trusted proxy
    private static final Set<String> TRUSTED_PROXY_PREFIXES = Set.of(
            "127.", "0:0:0:0:0:0:0:1", "::1",
            "10.", "192.168.",
            "172.16.", "172.17.", "172.18.", "172.19.", "172.20.",
            "172.21.", "172.22.", "172.23.", "172.24.", "172.25.",
            "172.26.", "172.27.", "172.28.", "172.29.", "172.30.", "172.31."
    );

    // "clientIp:path" → sliding window of request timestamps
    private final Map<String, Deque<Long>> buckets = new ConcurrentHashMap<>();

    @Override
    protected void doFilterInternal(HttpServletRequest request,
                                    HttpServletResponse response,
                                    FilterChain chain) throws ServletException, IOException {

        if (!"POST".equalsIgnoreCase(request.getMethod())) {
            chain.doFilter(request, response);
            return;
        }

        String path = request.getRequestURI();
        Limit limit = LIMITS.stream()
                .filter(l -> path.equals(l.path()))
                .findFirst().orElse(null);

        if (limit == null) {
            chain.doFilter(request, response);
            return;
        }

        String ip = resolveClientIp(request);
        String key = ip + ":" + limit.path();
        long now = System.currentTimeMillis();
        long cutoff = now - limit.windowMs();

        Deque<Long> window = buckets.computeIfAbsent(key, k -> new ArrayDeque<>());
        synchronized (window) {
            while (!window.isEmpty() && window.peekFirst() < cutoff) {
                window.pollFirst();
            }
            if (window.size() >= limit.max()) {
                sendTooManyRequests(response);
                return;
            }
            window.addLast(now);
        }

        chain.doFilter(request, response);
    }

    private String resolveClientIp(HttpServletRequest request) {
        String remoteAddr = request.getRemoteAddr();
        if (isTrustedProxy(remoteAddr)) {
            String xff = request.getHeader("X-Forwarded-For");
            if (xff != null && !xff.isBlank()) {
                return xff.split(",")[0].strip();
            }
        }
        return remoteAddr;
    }

    private boolean isTrustedProxy(String ip) {
        if (ip == null) return false;
        for (String prefix : TRUSTED_PROXY_PREFIXES) {
            if (ip.startsWith(prefix)) return true;
        }
        return false;
    }

    private void sendTooManyRequests(HttpServletResponse response) throws IOException {
        response.setStatus(429);
        response.setContentType("text/html;charset=UTF-8");
        response.getWriter().write("""
                <!DOCTYPE html>
                <html lang="en">
                <head><meta charset="utf-8">
                <meta name="viewport" content="width=device-width,initial-scale=1">
                <title>Too Many Requests — Vevra</title>
                <style>
                  body{font-family:system-ui,sans-serif;text-align:center;
                       padding:80px 20px;background:#f4f3ef;color:#1d3557}
                  h1{font-size:2.2rem;margin-bottom:16px}
                  p{color:#5d6b7a;margin-bottom:36px}
                  a{background:#2c4a76;color:#fff;padding:12px 32px;
                    border-radius:999px;text-decoration:none;font-weight:600}
                </style>
                </head>
                <body>
                <h1>429 — Too Many Requests</h1>
                <p>You have made too many requests in a short time.<br>
                   Please wait a moment and try again.</p>
                <a href="/">Return home</a>
                </body>
                </html>
                """);
    }
}
