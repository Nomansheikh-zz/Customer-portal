
# Spherey Customer Portal (Laravel)

Brief: A Laravel-based customer portal for Spherey. This repository contains backend Laravel app, API endpoints, payment integrations, and utilities.

## Features
- User authentication and token-based API login (`App\Http\Controllers\Auth\AuthController`) — see [`app/Http/Controllers/Auth/AuthController.php`](app/Http/Controllers/Auth/AuthController.php).
- Payment integrations (example: Checkout SDK wrapper) — see [`app/PaymentMethods/CreditCardPayment.php`](app/PaymentMethods/CreditCardPayment.php).
- Helper utilities and file URL helpers — see [`app/Helpers/Helper.php`](app/Helpers/Helper.php).
- Job, job-type, and repository layers for business logic — examples in `app/Repositories` and `app/Models` (e.g. [`app/Models/JobType.php`](app/Models/JobType.php)).
- Artisan console commands and scheduling — kernel at [`App\Console\Kernel`](app/Console/Kernel.php) and [`routes/console.php`](routes/console.php).
- PHPUnit configuration for tests — see [`phpunit.xml`](phpunit.xml).

## Technologies
- PHP 8.x (compatible with Laravel 8/9; check composer.json) — see [composer.json](composer.json).
- Laravel framework (application bootstrap: [`bootstrap/app.php`](bootstrap/app.php), public entry: [`public/index.php`](public/index.php)).
- MySQL / supported DB drivers (configured in [`config/database.php`](config/database.php)).
- Redis (optional) — `config/database.php` includes Redis config.
- Frontend toolchain: npm, Vite/Tailwind (see `package.json`, `vite.config.js`, `tailwind.config.js`).
- PHPUnit for tests (configured via [`phpunit.xml`](phpunit.xml)).

## Prerequisites
- PHP (matching project requirements)
- Composer
- Node.js + npm
- Database server (MySQL, MariaDB, etc.)
- (Optional) Redis, S3-compatible storage if using remote filesystems

## Quick start (development)
1. Clone the repository:
   ```sh
   git clone <repo-url> .
   ```

2. Install PHP dependencies:
   ```sh
   composer install
   ```

3. Install JS dependencies and build assets:
   ```sh
   npm install
   npm run dev    # or `npm run build` for production
   ```

4. Copy environment and set variables:
   ```sh
   cp .env.example .env
   # Edit .env: APP_URL, DB_*, MAIL_*, SANDBOX keys, storage, etc.
   ```
   Important files: [`config/app.php`](config/app.php), [`config/database.php`](config/database.php).

5. Generate app key:
   ```sh
   php artisan key:generate
   ```

6. Run database migrations and seeders:
   ```sh
   php artisan migrate
   php artisan db:seed   # if seeders exist
   ```

7. (If you store uploaded files locally) Create storage symlink:
   ```sh
   php artisan storage:link
   ```

8. Start the local server:
   ```sh
   php artisan serve
   # or use your local environment (Valet, Homestead, Docker)
   ```

9. Access the app at the configured `APP_URL` (default `http://localhost:8000`).

## Running tests
- Unit and feature tests are configured in [`phpunit.xml`](phpunit.xml).
```sh
vendor/bin/phpunit
# or
./vendor/bin/phpunit --configuration phpunit.xml
```

## API Authentication
- Token creation uses Laravel Sanctum / personal access tokens (see `login` in [`App\Http\Controllers\Auth\AuthController`](app/Http/Controllers/Auth/AuthController.php)).
- Logout revokes tokens (`logout` method).

## Payments
- Payment SDK is initialized in payment classes (example: [`app/PaymentMethods/CreditCardPayment.php`](app/PaymentMethods/CreditCardPayment.php)). Configure keys via `.env` / `config/services.php`.

## Logs & Debugging
- Logs located at `storage/logs/laravel.log` — see [`config/logging.php`](config/logging.php).
- When debugging, set `APP_DEBUG=true` in `.env` (do not enable in production).

## Common Artisan commands
- Run scheduled tasks manually:
  ```sh
  php artisan schedule:run
  ```
- Run queues:
  ```sh
  php artisan queue:work
  ```

## CI / Testing notes
- `phpunit.xml` sets testing env variables (e.g. `APP_ENV=testing`). Adjust DB settings for CI or use in-memory sqlite if desired.

## Troubleshooting
- Missing vendor autoload: run `composer install`.
- Storage 404s: run `php artisan storage:link` or ensure remote disk configured in `config/filesystems.php`.
- Environment not set: ensure `.env` exists (post-root composer script copies `.env.example` on first project creation).

## Files of interest
- Application entry: [`public/index.php`](public/index.php)
- Application bootstrap: [`bootstrap/app.php`](bootstrap/app.php)
- Console Kernel: [`app/Console/Kernel.php`](app/Console/Kernel.php)
- HTTP Kernel: [`app/Http/Kernel.php`](app/Http/Kernel.php)
- Composer config: [composer.json](composer.json)
- PHPUnit config: [phpunit.xml](phpunit.xml)
- Artisan binary: [artisan](artisan)
- Helpers autoloaded via composer: [`app/Helpers/Helper.php`](app/Helpers/Helper.php)

## Contributing
- Follow PSR-12 / project coding standards. Use `composer` and `npm` scripts defined in [composer.json](composer.json) and `package.json`.

## License
- Check repository root for license file or organization policy.

<!-- End of file -->
