#!/bin/bash
set -e

# Generate APP_KEY if not set (though it should be set in environment)
if [ -z "$APP_KEY" ]; then
    echo "Warning: APP_KEY is not set. Generating one..."
    php artisan key:generate --show
fi

# Run migrations if RUN_MIGRATIONS is true
if [ "$RUN_MIGRATIONS" = "true" ]; then
    echo "Running migrations..."
    php artisan migrate --force
fi

# Clear and Cache config/routes
php artisan config:cache
php artisan route:cache
php artisan view:cache

exec "$@"
