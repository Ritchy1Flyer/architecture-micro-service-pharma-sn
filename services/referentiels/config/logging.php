<?php

return [
    'default' => env('LOG_CHANNEL', 'stderr'),

    'channels' => [
        // Sortie stderr — collectée par Docker logs
        'stderr' => [
            'driver'    => 'monolog',
            'handler'   => Monolog\Handler\StreamHandler::class,
            'formatter' => Monolog\Formatter\JsonFormatter::class,
            'with'      => ['stream' => 'php://stderr'],
            'level'     => env('LOG_LEVEL', 'debug'),
        ],
    ],
];
