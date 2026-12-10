package fr.upec.cefisi.auth;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.JwsHeader;
import org.springframework.security.oauth2.jwt.JwtClaimsSet;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.JwtEncoderParameters;
import org.springframework.stereotype.Service;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.util.UUID;

@Service
public class JwtService {

	private final JwtEncoder encoder;
	private final Clock clock;
	private final Duration lifetime;

	public JwtService(JwtEncoder encoder, Clock clock,
			@Value("${app.security.jwt-expiration-minutes:30}") long expirationMinutes) {
		this.encoder = encoder;
		this.clock = clock;
		this.lifetime = Duration.ofMinutes(expirationMinutes);
	}

	public Duration getLifetime() {
		return lifetime;
	}

	public String issue(AppUser user) {
		Instant now = clock.instant();
		JwtClaimsSet claims = JwtClaimsSet.builder()
				.subject(String.valueOf(user.getId()))
				.claim("username", user.getUsername())
				.claim("role", user.getRole().getLabel())
				.id(UUID.randomUUID().toString())
				.issuedAt(now)
				.expiresAt(now.plus(lifetime))
				.build();
		JwsHeader header = JwsHeader.with(MacAlgorithm.HS512).build();
		return encoder.encode(JwtEncoderParameters.from(header, claims)).getTokenValue();
	}
}
