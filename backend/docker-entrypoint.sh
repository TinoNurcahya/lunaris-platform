#!/bin/sh

# Run migrations if enabled
if [ "$RUN_MIGRATIONS" = "true" ]; then
    echo "Running migrations..."
    php artisan migrate --force
fi

# Clear and cache config
echo "Caching configuration..."
php artisan config:cache
php artisan route:cache
php artisan view:cache

# Start Laravel
echo "Starting Laravel..."
exec php artisan serve --host=0.0.0.0 --port=${PORT:-8080}
