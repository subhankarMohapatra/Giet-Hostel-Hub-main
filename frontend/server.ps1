$ErrorActionPreference = 'Stop'
$listener = New-Object System.Net.HttpListener
$prefix = 'http://localhost:8080/'
$listener.Prefixes.Add($prefix)
$listener.Start()
Write-Host "Server started on http://localhost:8080/ (Ctrl+C to stop)"
while ($listener.IsListening) {
    try {
        $context = $listener.GetContext()
    } catch {
        break
    }
    $req = $context.Request
    $path = $req.Url.AbsolutePath.TrimStart('/')
    if ($path -eq '') { $path = 'index.html' }
    $file = Join-Path (Get-Location) $path
    if (-not (Test-Path $file)) {
        $context.Response.StatusCode = 404
        $resp = 'Not found'
        $buffer = [System.Text.Encoding]::UTF8.GetBytes($resp)
        $context.Response.OutputStream.Write($buffer,0,$buffer.Length)
        $context.Response.Close()
        continue
    }
    $bytes = [System.IO.File]::ReadAllBytes($file)
    $context.Response.ContentLength64 = $bytes.Length
    $ext = [System.IO.Path]::GetExtension($file).ToLower()
    switch ($ext) {
        '.html' { $context.Response.ContentType = 'text/html' }
        '.css'  { $context.Response.ContentType = 'text/css' }
        '.js'   { $context.Response.ContentType = 'application/javascript' }
        '.json' { $context.Response.ContentType = 'application/json' }
        '.png'  { $context.Response.ContentType = 'image/png' }
        '.jpg'  { $context.Response.ContentType = 'image/jpeg' }
        '.jpeg' { $context.Response.ContentType = 'image/jpeg' }
        '.webp' { $context.Response.ContentType = 'image/webp' }
        '.mp4'  { $context.Response.ContentType = 'video/mp4' }
        default { $context.Response.ContentType = 'application/octet-stream' }
    }
    $context.Response.OutputStream.Write($bytes,0,$bytes.Length)
    $context.Response.Close()
}
$listener.Stop()
Write-Host 'Server stopped.'
