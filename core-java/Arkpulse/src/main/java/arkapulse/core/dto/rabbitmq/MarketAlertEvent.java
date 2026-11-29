package arkapulse.core.dto.rabbitmq;

public record MarketAlertEvent(
        String symbol,
        double changePercent,
        String trend,
        String affectedGoalType
) {
}
