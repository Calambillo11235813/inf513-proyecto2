<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>@yield('title', 'Aviso del Sistema') - Fundación FEDER</title>
    <style>
        *, *::before, *::after { box-sizing: border-box; }
        body {
            margin: 0;
            min-height: 100vh;
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
            background: linear-gradient(135deg, #0f172a 0%, #1e293b 55%, #064e3b 100%);
            color: #1e293b;
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 24px;
        }
        .card {
            width: 100%;
            max-width: 520px;
            background: #ffffff;
            border-radius: 20px;
            box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.35);
            overflow: hidden;
            text-align: center;
        }
        .header {
            background: linear-gradient(135deg, #065f46, #0f172a);
            padding: 28px 24px;
            color: #ffffff;
        }
        .logo-badge {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            width: 48px;
            height: 48px;
            border-radius: 14px;
            background: rgba(255, 255, 255, 0.14);
            border: 1px solid rgba(255, 255, 255, 0.2);
            font-size: 24px;
            font-weight: 800;
            margin-bottom: 10px;
        }
        .brand {
            font-size: 16px;
            font-weight: 800;
            letter-spacing: 0.3px;
            margin: 0;
        }
        .subtitle {
            font-size: 11px;
            color: #a7f3d0;
            text-transform: uppercase;
            letter-spacing: 1.2px;
            margin: 4px 0 0;
        }
        .body {
            padding: 32px 28px 28px;
        }
        .code-pill {
            display: inline-block;
            padding: 5px 14px;
            border-radius: 9999px;
            background: #ecfdf5;
            border: 1px solid #a7f3d0;
            color: #065f46;
            font-size: 12px;
            font-weight: 700;
            letter-spacing: 0.5px;
            margin-bottom: 14px;
        }
        h1 {
            font-size: 22px;
            color: #0f172a;
            margin: 0 0 10px;
            line-height: 1.3;
        }
        p.message {
            font-size: 14px;
            color: #475569;
            line-height: 1.65;
            margin: 0 0 24px;
        }
        .actions {
            display: flex;
            flex-wrap: wrap;
            gap: 10px;
            justify-content: center;
        }
        .btn {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            gap: 6px;
            padding: 11px 20px;
            border-radius: 12px;
            font-size: 13px;
            font-weight: 700;
            text-decoration: none;
            cursor: pointer;
            border: none;
            transition: background 0.15s ease, transform 0.1s ease;
        }
        .btn-primary {
            background: #047857;
            color: #ffffff;
        }
        .btn-primary:hover { background: #065f46; }
        .btn-secondary {
            background: #f1f5f9;
            color: #334155;
            border: 1px solid #cbd5e1;
        }
        .btn-secondary:hover { background: #e2e8f0; }
        .footer {
            padding: 14px 24px;
            background: #f8fafc;
            border-top: 1px solid #e2e8f0;
            font-size: 11px;
            color: #64748b;
        }
    </style>
</head>
<body>
    <main class="card" role="alert">
        <div class="header">
            <div class="logo-badge">@yield('icon', 'F')</div>
            <p class="brand">Fundación FEDER</p>
            <p class="subtitle">Portal Institucional • Desarrollo Rural Chiquitano</p>
        </div>

        <div class="body">
            <span class="code-pill">@yield('code', 'Aviso')</span>
            <h1>@yield('heading')</h1>
            <p class="message">@yield('message')</p>

            <div class="actions">
                <button type="button" class="btn btn-primary" onclick="window.location.reload()">
                    ↻ Reintentar
                </button>
                <a href="{{ url('/') }}" class="btn btn-secondary">
                    ← Ir al inicio
                </a>
            </div>
        </div>

        <div class="footer">
            Si el inconveniente persiste, contáctanos en <strong>contacto@feder.org.bo</strong>.
        </div>
    </main>
</body>
</html>
