# ─────────────────────────────────────────────────────────────────────────────
# Service auth — Laravel 11 · JWT · PostgreSQL
# Base Debian (Bookworm) : pdo_pgsql compile sans LLVM/JIT (vs Alpine 3.24+)
# Build multi-stage : vendor Composer → runtime non-root
# ─────────────────────────────────────────────────────────────────────────────

# ── Stage 1 : Vendor Composer ────────────────────────────────────────────────
FROM composer:2.7 AS vendor

WORKDIR /app
COPY composer.json ./
RUN composer install \
    --no-dev \
    --optimize-autoloader \
    --no-interaction \
    --no-progress \
    --no-scripts \
    --ignore-platform-reqs

# ── Stage 2 : Runtime ────────────────────────────────────────────────────────
FROM php:8.2-cli

RUN apt-get update \
    && apt-get install -y --no-install-recommends \
        libpq-dev \
        libpq5 \
        netcat-openbsd \
        curl \
    && docker-php-ext-install -j"$(nproc)" pdo pdo_pgsql \
    && apt-get purge -y libpq-dev \
    && apt-get autoremove -y \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

COPY --from=vendor /app/vendor ./vendor
COPY . .

RUN mkdir -p storage/framework/cache/data \
             storage/framework/sessions \
             storage/framework/views \
             storage/logs \
             bootstrap/cache

RUN groupadd -r pharma \
    && useradd -r -g pharma -u 1000 pharma \
    && chown -R pharma:pharma /app

USER pharma

EXPOSE 8000

ENTRYPOINT ["bash", "/app/docker-entrypoint.sh"]
