<?php

use Illuminate\Database\QueryException;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;

/**
 * Configuración del arranque de la aplicación Laravel (Portal FEDER).
 * Define enrutamiento, middlewares globales y manejo de excepciones.
 */
return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware): void {
        // Middlewares para la capa web e integración con Inertia.js
        $middleware->web(append: [
            \App\Http\Middleware\HandleInertiaRequests::class,
            \Illuminate\Http\Middleware\AddLinkHeadersForPreloadedAssets::class,
        ]);

        // Alias de middlewares de control de acceso por roles
        $middleware->alias([
            'role' => \App\Http\Middleware\CheckRole::class,
        ]);

        // Excluir webhook de Stripe de la verificación CSRF
        $middleware->validateCsrfTokens(except: [
            'stripe/webhook',
        ]);
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        $exceptions->shouldRenderJsonWhen(
            fn (Request $request) => $request->is('api/*') || $request->expectsJson(),
        );

        // Respuesta amigable si cae la conexión con PostgreSQL / base de datos
        $esFalloConexionBd = static function (\Throwable $e): bool {
            $codigo = (string) $e->getCode();
            $mensaje = strtolower($e->getMessage());

            if (in_array($codigo, ['08001', '08003', '08004', '08006', '08007', '57P01', '57P02', '57P03', '2002', '2006'], true)) {
                return true;
            }

            foreach ([
                'could not connect',
                'connection refused',
                'connection timed out',
                'no connection could be made',
                'server closed the connection',
                'could not translate host name',
                'sqlstate[08006]',
                'sqlstate[08001]',
                'sqlstate[hy000] [2002]',
            ] as $patron) {
                if (str_contains($mensaje, $patron)) {
                    return true;
                }
            }

            return false;
        };

        $responderErrorBd = static function (\Throwable $e, Request $request) {
            Log::error('Error de conexión con la base de datos: ' . $e->getMessage());

            if ($request->is('api/*') || ($request->expectsJson() && ! $request->header('X-Inertia'))) {
                return response()->json([
                    'message' => 'Servicio temporalmente no disponible: no pudimos conectar con la base de datos. Inténtalo nuevamente en unos segundos.',
                ], 503);
            }

            return response()->view('errors.database', [], 503);
        };

        $exceptions->render(function (QueryException $e, Request $request) use ($esFalloConexionBd, $responderErrorBd) {
            if ($esFalloConexionBd($e)) {
                return $responderErrorBd($e, $request);
            }

            return null;
        });

        $exceptions->render(function (\PDOException $e, Request $request) use ($esFalloConexionBd, $responderErrorBd) {
            if ($esFalloConexionBd($e)) {
                return $responderErrorBd($e, $request);
            }

            return null;
        });
    })->create();
