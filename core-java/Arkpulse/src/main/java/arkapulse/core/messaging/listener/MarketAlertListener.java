package arkapulse.core.messaging.listener;

import arkapulse.core.config.RabbitMQConfig;
import arkapulse.core.dto.rabbitmq.MarketAlertEvent;
import arkapulse.core.entities.Goal;
import arkapulse.core.entities.enums.GoalStatus;
import arkapulse.core.entities.enums.GoalType;
import arkapulse.core.messaging.producer.AdviceRequestProducer;
import arkapulse.core.repositories.GoalRepository;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Component
public class MarketAlertListener {
    private final GoalRepository goalRepository;
    private final AdviceRequestProducer adviceRequestProducer;

    public MarketAlertListener(GoalRepository goalRepository, AdviceRequestProducer adviceRequestProducer) {
        this.goalRepository = goalRepository;
        this.adviceRequestProducer = adviceRequestProducer;
    }

    @Transactional
    @RabbitListener(queues = RabbitMQConfig.MARKET_ALERT_QUEUE)
    public void onMarketAlert(MarketAlertEvent alert) {
        GoalType targetType = GoalType.valueOf(alert.affectedGoalType().toUpperCase());
        List<Goal> affectedGoals = goalRepository.findByType(targetType);

        for (Goal goal : affectedGoals) {
            goal.setStatus(GoalStatus.PENDING_AI);
            goalRepository.save(goal);
            adviceRequestProducer.sendAdviceRequest(goal);
        }
    }
}
