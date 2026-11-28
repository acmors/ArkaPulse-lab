package arkapulse.core.dto.rabbitmq;

public record EmailVerificationEvent(
        String name,
        String email,
        String code
) {
}
