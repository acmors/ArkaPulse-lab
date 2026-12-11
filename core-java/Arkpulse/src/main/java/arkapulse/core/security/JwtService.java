package arkapulse.core.security;

import arkapulse.core.entities.Customer;
import org.springframework.security.oauth2.jwt.JwtClaimsSet;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.JwtEncoderParameters;
import org.springframework.stereotype.Service;

import java.time.Instant;

@Service
public class JwtService {
    private final JwtEncoder jwtEncoder;

    public JwtService(JwtEncoder jwtEncoder) {
        this.jwtEncoder = jwtEncoder;
    }

    public String generateToken(Customer customer){
        Instant now = Instant.now();

        var claims = JwtClaimsSet.builder()
                .issuer("arkapulse.core")
                .subject(customer.getEmail())
                .issuedAt(now)
                .expiresAt(now.plusSeconds(3600))
                .claim("customerId", customer.getId())
                .build();

        return jwtEncoder.encode(JwtEncoderParameters.from(claims)).getTokenValue();
    }
}
