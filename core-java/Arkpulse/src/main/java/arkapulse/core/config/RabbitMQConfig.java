package arkapulse.core.config;

import org.springframework.amqp.core.*;
import org.springframework.amqp.support.converter.JacksonJsonMessageConverter;
import org.springframework.amqp.support.converter.MessageConverter;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class RabbitMQConfig {


    public static final String EXCHANGE_NAME = "advisor.exchange";
    public static final String DLX_NAME = "advisor.dlx";

    public static final String REQUEST_QUEUE = "advisor.request.queue";
    public static final String RESPONSE_QUEUE = "advisor.response.queue";

    public static final String EMAIL_QUEUE = "email.verification.queue";
    public static final String DLQ_QUEUE = "advisor.dlq";

    public static final String REQUEST_ROUTING_KEY = "advisor.request";
    public static final String RESPONSE_ROUTING_KEY = "advisor.response";

    public static final String EMAIL_ROUTING_KEY = "email.verification";
    public static final String DLQ_ROUTING_KEY = "advisor.dlq";

    public static final String MARKET_ALERT_QUEUE = "market.alert.queue";
    public static final String MARKET_ALERT_ROUTING_KEY = "market.alert";

    @Bean
    public DirectExchange advisorExchange() {
        return new DirectExchange(EXCHANGE_NAME);
    }
    @Bean
    public DirectExchange deadLetterExchange() {
        return new DirectExchange(DLX_NAME);
    }

    @Bean
    public Queue requestQueue() {
        return QueueBuilder.durable(REQUEST_QUEUE)
                .withArgument("x-dead-letter-exchange", DLX_NAME)
                .withArgument("x-dead-letter-routing-key", DLQ_ROUTING_KEY)
                .build();
    }
    @Bean
    public Queue responseQueue() {
        return QueueBuilder.durable(RESPONSE_QUEUE)
                .withArgument("x-dead-letter-exchange", DLX_NAME)
                .withArgument("x-dead-letter-routing-key", DLQ_ROUTING_KEY)
                .build();
    }
    @Bean
    public Queue emailQueue() {
        return QueueBuilder.durable(EMAIL_QUEUE)
                .withArgument("x-dead-letter-exchange", DLX_NAME)
                .withArgument("x-dead-letter-routing-key", DLQ_ROUTING_KEY)
                .build();
    }

    @Bean
    public Queue marketAlertQueue() {
        return QueueBuilder.durable(MARKET_ALERT_QUEUE)
                .withArgument("x-dead-letter-exchange", DLX_NAME)
                .withArgument("x-dead-letter-routing-key", DLQ_ROUTING_KEY)
                .build();
    }

    @Bean
    public Queue deadLetterQueue() {
        return QueueBuilder.durable(DLQ_QUEUE).build();
    }

    @Bean
    public Binding requestBinding(Queue requestQueue, DirectExchange advisorExchange) {
        return BindingBuilder.bind(requestQueue).to(advisorExchange).with(REQUEST_ROUTING_KEY);
    }
    @Bean
    public Binding responseBinding(Queue responseQueue, DirectExchange advisorExchange) {
        return BindingBuilder.bind(responseQueue).to(advisorExchange).with(RESPONSE_ROUTING_KEY);
    }
    @Bean
    public Binding emailBinding(Queue emailQueue, DirectExchange advisorExchange) {
        return BindingBuilder.bind(emailQueue).to(advisorExchange).with(EMAIL_ROUTING_KEY);
    }
    @Bean
    public Binding dlqBinding(Queue deadLetterQueue, DirectExchange deadLetterExchange) {
        return BindingBuilder.bind(deadLetterQueue).to(deadLetterExchange).with(DLQ_ROUTING_KEY);
    }

    @Bean
    public Binding marketAlertBinding(Queue marketAlertQueue, DirectExchange advisorExchange) {
        return BindingBuilder.bind(marketAlertQueue).to(advisorExchange).with(MARKET_ALERT_ROUTING_KEY);
    }

    @Bean
    public MessageConverter jsonMessageConverter() {
        return new JacksonJsonMessageConverter();
    }
}
