package arkapulse.core.messaging.producer;

import arkapulse.core.config.RabbitMQConfig;
import arkapulse.core.dto.rabbitmq.AdviceRequestEvent;
import arkapulse.core.entities.Goal;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.stereotype.Component;

@Component
public class AdviceRequestProducer {

    private final RabbitTemplate rabbitTemplate;

    public AdviceRequestProducer(RabbitTemplate rabbitTemplate) {
        this.rabbitTemplate = rabbitTemplate;
    }

    public void sendAdviceRequest(Goal goal){
        String profile = goal.getCustomer().getRiskProfile() != null
                ? goal.getCustomer().getRiskProfile().name()
                : "CONSERVATIVE";

        AdviceRequestEvent event = new AdviceRequestEvent(
                goal.getId(),
                goal.getCustomer().getId(),
                goal.getCustomer().getName(),
                profile,
                goal.getType().name(),
                goal.getTitle(),
                goal.getTargetAmount(),
                goal.getHorizonMonths()
        );

        rabbitTemplate.convertAndSend(
                RabbitMQConfig.EXCHANGE_NAME,
                RabbitMQConfig.REQUEST_ROUTING_KEY,
                event
        );
    }
}
