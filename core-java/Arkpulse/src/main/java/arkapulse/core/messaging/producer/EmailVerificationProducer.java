package arkapulse.core.messaging.producer;

import arkapulse.core.config.RabbitMQConfig;
import arkapulse.core.dto.rabbitmq.EmailVerificationEvent;
import arkapulse.core.entities.Customer;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.stereotype.Component;

@Component
public class EmailVerificationProducer {

    private final RabbitTemplate rabbitTemplate;

    public EmailVerificationProducer(RabbitTemplate rabbitTemplate) {
        this.rabbitTemplate = rabbitTemplate;
    }

    public void sendVerificationCode(Customer customer){
        EmailVerificationEvent event = new EmailVerificationEvent(
                customer.getName(),
                customer.getEmail(),
                customer.getCode()
        );

        rabbitTemplate.convertAndSend(
                RabbitMQConfig.EXCHANGE_NAME,
                RabbitMQConfig.REQUEST_ROUTING_KEY,
                event
        );
    }
}
