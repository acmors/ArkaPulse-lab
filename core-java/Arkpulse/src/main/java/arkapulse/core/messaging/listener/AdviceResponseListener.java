package arkapulse.core.messaging.listener;

import arkapulse.core.config.RabbitMQConfig;
import arkapulse.core.dto.rabbitmq.AdviceResponseEvent;
import arkapulse.core.services.RecommendationService;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.stereotype.Component;

@Component
public class AdviceResponseListener {

    private final RecommendationService recommendationService;

    public AdviceResponseListener(RecommendationService recommendationService) {
        this.recommendationService = recommendationService;
    }

    @RabbitListener(queues = RabbitMQConfig.RESPONSE_QUEUE)
    public void onAdviceReceived(AdviceResponseEvent event){
        recommendationService.saveFromEvent(event);
    }
}
