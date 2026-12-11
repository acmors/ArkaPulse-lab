package arkapulse.core.dto.auth;

public record LoginRequest(
        String email,
        String password
) {
}
