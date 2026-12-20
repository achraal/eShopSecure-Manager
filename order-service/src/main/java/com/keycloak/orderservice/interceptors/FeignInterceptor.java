package com.keycloak.orderservice.interceptors;

import feign.RequestInterceptor;
import feign.RequestTemplate;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContext;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.oauth2.core.oidc.user.DefaultOidcUser;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationToken;
import org.springframework.stereotype.Component;

@Component
public class FeignInterceptor implements RequestInterceptor {
    @Override
    public void apply(RequestTemplate template) {
        SecurityContext context = SecurityContextHolder.getContext();
        Authentication authentication = context.getAuthentication();
//        System.out.println("**********************************");
//        System.out.println(authentication.getClass().getName());
//        System.out.println("**********************************");
        JwtAuthenticationToken jwtAuthenticationToken = (JwtAuthenticationToken) authentication;
        String jwtAccessToken = jwtAuthenticationToken.getToken().getTokenValue();
        template.header("Authorization", "Bearer " + jwtAccessToken);
        //System.out.println("Access Token => " + jwtAccessToken);
        //OAuth2AuthenticationToken oAuth2AuthenticationToken = (0Auth2AuthenticationToken) authentication;
        //DefaultOidcUser oidcUser = (DefaultOidcUser) oAuth2AuthenticationToken.getPrincipal();
        //String jwtTokenValue = oidcUser.getIdToken().getTokenValue();
    }
}
