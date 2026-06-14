<?php

namespace App\Services;

use PhpAmqpLib\Connection\AMQPStreamConnection;
use PhpAmqpLib\Message\AMQPMessage;

class EventPublisher
{
    private const EXCHANGE = 'pharma.events';

    public function publish(string $routingKey, array $payload): void
    {
        try {
            $connection = new AMQPStreamConnection(
                env('RABBITMQ_HOST', 'rabbitmq'),
                (int) env('RABBITMQ_PORT', 5672),
                env('RABBITMQ_USER', 'guest'),
                env('RABBITMQ_PASS', 'guest'),
                env('RABBITMQ_VHOST', '/'),
            );

            $channel = $connection->channel();

            $channel->exchange_declare(
                self::EXCHANGE,
                'topic',
                passive: false,
                durable: true,
                auto_delete: false,
            );

            $msg = new AMQPMessage(
                json_encode([
                    'event'     => $routingKey,
                    'payload'   => $payload,
                    'timestamp' => now()->toIso8601String(),
                    'source'    => 'pharmacie',
                ]),
                [
                    'delivery_mode' => AMQPMessage::DELIVERY_MODE_PERSISTENT,
                    'content_type'  => 'application/json',
                ],
            );

            $channel->basic_publish($msg, self::EXCHANGE, $routingKey);
            $channel->close();
            $connection->close();
        } catch (\Throwable $e) {
            logger()->error('Échec publication événement RabbitMQ', [
                'routing_key' => $routingKey,
                'error'       => $e->getMessage(),
            ]);
        }
    }
}
