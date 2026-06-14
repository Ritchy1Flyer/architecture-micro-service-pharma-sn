<?php

return [
    'default' => 'pgsql',

    'connections' => [
        'pgsql' => [
            'driver'   => 'pgsql',
            'host'     => env('DB_HOST', 'pharmacie_db'),
            'port'     => env('DB_PORT', '5432'),
            'database' => env('DB_DATABASE', 'pharmacie_db'),
            'username' => env('DB_USERNAME', 'pharmacie'),
            'password' => env('DB_PASSWORD', ''),
            'charset'  => 'utf8',
            'schema'   => 'public',
            'sslmode'  => 'prefer',
        ],
    ],

    'migrations' => [
        'table'                  => 'migrations',
        'update_date_on_publish' => true,
    ],
];
