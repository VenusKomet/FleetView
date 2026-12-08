#!/bin/sh
set -e

python manage.py migrate --noinput
python manage.py collectstatic --noinput >/dev/null

if [ "${DJANGO_SEED_DEMO:-false}" = "true" ]; then
  python manage.py seed_demo
  python manage.py seed_vehicles
fi

exec gunicorn config.wsgi:application --bind 0.0.0.0:8000 --workers 3 --access-logfile -
