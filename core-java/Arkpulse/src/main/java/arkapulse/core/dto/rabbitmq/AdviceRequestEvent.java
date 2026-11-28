package arkapulse.core.dto.rabbitmq;

import java.math.BigDecimal;

public record AdviceRequestEvent(
        Long goalId,
        Long customerId,
        String customerName,
        String riskProfile,
        String goalType,
        String goalTitle,
        BigDecimal targetAmount,
        Integer horizonMonths
) {
}
