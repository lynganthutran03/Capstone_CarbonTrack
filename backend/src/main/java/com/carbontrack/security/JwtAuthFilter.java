package com.carbontrack.security;

import com.carbontrack.model.User;
import com.carbontrack.service.PresenceService;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.data.mongodb.core.query.Query;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.List;

@Component
public class JwtAuthFilter extends OncePerRequestFilter {

    private final JwtService jwtService;
    private final PresenceService presenceService;
    private final MongoTemplate mongo;

    public JwtAuthFilter(JwtService jwtService, PresenceService presenceService, MongoTemplate mongo) {
        this.jwtService = jwtService;
        this.presenceService = presenceService;
        this.mongo = mongo;
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request,
                                    HttpServletResponse response,
                                    FilterChain filterChain) throws ServletException, IOException {

        String authHeader = request.getHeader("Authorization");

        if (authHeader != null && authHeader.startsWith("Bearer ")) {
            JwtService.TokenClaims claims = jwtService.parse(authHeader.substring(7));
            User user = claims == null ? null : loadAuthInfo(claims.userId());

            if (user != null && user.getTokenVersion() == claims.tokenVersion()) {
                var authorities = List.of(new SimpleGrantedAuthority("ROLE_" + user.getRole()));
                var auth = new UsernamePasswordAuthenticationToken(user.getId(), null, authorities);
                auth.setDetails(new WebAuthenticationDetailsSource().buildDetails(request));
                SecurityContextHolder.getContext().setAuthentication(auth);

                presenceService.touch(user.getId());
            }
        }

        filterChain.doFilter(request, response);
    }

    private User loadAuthInfo(String userId) {
        Query q = new Query(Criteria.where("_id").is(userId));
        q.fields().include("role", "tokenVersion");
        return mongo.findOne(q, User.class);
    }
}
