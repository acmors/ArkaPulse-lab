package arkapulse.core.dto.rabbitmq;

public record AdviceResponseEvent(
        Long goalId,
        String headline,
        String explanation,
        String avoidWarning,
        String suggestedMixJson,
        String marketSnapshotJson
) {
}
