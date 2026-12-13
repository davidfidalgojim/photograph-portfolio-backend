param([int]$DatabasePort=3316)
$ErrorActionPreference='Stop'
Push-Location $PSScriptRoot/..
try {
    $env:DB_PORT=[string]$DatabasePort
    $env:DEFAULT_ADMIN_EMAIL=Read-Host 'Correo de la nueva cuenta de administración'
    $env:DEFAULT_ADMIN_USERNAME=Read-Host 'Nombre de usuario'
    $secure=Read-Host 'Contraseña de la nueva cuenta' -AsSecureString
    if (!$env:DEFAULT_ADMIN_EMAIL -or !$env:DEFAULT_ADMIN_USERNAME -or $secure.Length -lt 6) {throw 'Completa el correo, el usuario y una contraseña de al menos seis caracteres.'}
    $env:DEFAULT_ADMIN_PASSWORD=[Net.NetworkCredential]::new('',$secure).Password
    node scripts/provision-admin.cjs
    if ($LASTEXITCODE -ne 0) {throw 'No se pudo crear la cuenta.'}
} finally {
    Remove-Item Env:DEFAULT_ADMIN_PASSWORD,Env:DEFAULT_ADMIN_USERNAME,Env:DEFAULT_ADMIN_EMAIL -ErrorAction SilentlyContinue
    Pop-Location
}
