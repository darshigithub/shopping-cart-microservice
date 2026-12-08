[CmdletBinding()]
param(
    [int]$GatewayPort = 0,
    [int]$FrontendPort = 0,
    [int]$KafkaUiPort = 0,
    [int]$PaymentPort = 0,
    [string]$EnvFile = ''
)

Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'

if (-not $EnvFile) {
    $EnvFile = Join-Path $PSScriptRoot '..\.env'
}

function Read-DotEnv([string]$Path) {
    if (-not (Test-Path -LiteralPath $Path)) {
        throw "Environment file not found: $Path"
    }

    $values = @{}
    foreach ($line in Get-Content -LiteralPath $Path) {
        if ($line -match '^\s*([^#][^=]*)=(.*)$') {
            $values[$matches[1].Trim()] = $matches[2].Trim()
        }
    }
    return $values
}

function Resolve-Port([int]$Explicit, [string]$EnvironmentName, [hashtable]$Values, [int]$Default) {
    if ($Explicit -gt 0) {
        return $Explicit
    }
    $processValue = [Environment]::GetEnvironmentVariable($EnvironmentName)
    if ($processValue) {
        return [int]$processValue
    }
    if ($Values.ContainsKey($EnvironmentName) -and $Values[$EnvironmentName]) {
        return [int]$Values[$EnvironmentName]
    }
    return $Default
}

function Assert-HttpOk([string]$Name, [string]$Url) {
    $response = Invoke-WebRequest -UseBasicParsing -Uri $Url -TimeoutSec 20
    if ($response.StatusCode -ne 200) {
        throw "$Name returned HTTP $($response.StatusCode): $Url"
    }
    [pscustomobject]@{ Check = $Name; Result = 'PASS'; Detail = "HTTP $($response.StatusCode)" }
}

function Login([string]$BaseUrl, [string]$Email, [string]$Password) {
    $body = @{ email = $Email; password = $Password } | ConvertTo-Json
    $response = Invoke-RestMethod -Method Post -Uri "$BaseUrl/api/auth/login" `
        -ContentType 'application/json' -Body $body -TimeoutSec 30
    if (-not $response.accessToken) {
        throw 'Login response did not contain an access token'
    }
    return $response.accessToken
}

$settings = Read-DotEnv $EnvFile
$GatewayPort = Resolve-Port $GatewayPort 'API_GATEWAY_HOST_PORT' $settings 8080
$FrontendPort = Resolve-Port $FrontendPort 'FRONTEND_HOST_PORT' $settings 3000
$KafkaUiPort = Resolve-Port $KafkaUiPort 'KAFKA_UI_HOST_PORT' $settings 8087
$PaymentPort = Resolve-Port $PaymentPort 'PAYMENT_HOST_PORT' $settings 8088
$gateway = "http://localhost:$GatewayPort"
$results = @()

$results += Assert-HttpOk 'Gateway health' "$gateway/actuator/health"
$results += Assert-HttpOk 'Catalog through Gateway' "$gateway/api/products"
$results += Assert-HttpOk 'React frontend' "http://localhost:$FrontendPort/"
$results += Assert-HttpOk 'Kafka monitoring UI' "http://localhost:$KafkaUiPort/actuator/health"

foreach ($port in @(8081..8086 + $PaymentPort)) {
    $results += Assert-HttpOk "OpenAPI $port" "http://localhost:$port/v3/api-docs"
}

$requiredSeedKeys = @(
    'SEED_CUSTOMER_EMAIL',
    'SEED_CUSTOMER_PASSWORD',
    'SEED_ADMIN_EMAIL',
    'SEED_ADMIN_PASSWORD'
)
foreach ($key in $requiredSeedKeys) {
    if (-not $settings.ContainsKey($key) -or -not $settings[$key]) {
        throw "$key must be configured in $EnvFile"
    }
}

$customerToken = Login $gateway $settings['SEED_CUSTOMER_EMAIL'] $settings['SEED_CUSTOMER_PASSWORD']
$customerHeaders = @{ Authorization = "Bearer $customerToken" }
$cart = Invoke-RestMethod -Uri "$gateway/api/carts/me" -Headers $customerHeaders -TimeoutSec 30
$orders = @(Invoke-RestMethod -Uri "$gateway/api/orders" -Headers $customerHeaders -TimeoutSec 30)
$results += [pscustomobject]@{
    Check = 'Seed customer APIs'
    Result = 'PASS'
    Detail = "cart items=$($cart.itemCount), orders=$($orders.Count)"
}

$adminToken = Login $gateway $settings['SEED_ADMIN_EMAIL'] $settings['SEED_ADMIN_PASSWORD']
$adminHeaders = @{ Authorization = "Bearer $adminToken" }
$adminOrders = @(Invoke-RestMethod -Uri "$gateway/api/orders/admin" -Headers $adminHeaders -TimeoutSec 30)
$results += [pscustomobject]@{
    Check = 'Seed admin API'
    Result = 'PASS'
    Detail = "visible orders=$($adminOrders.Count)"
}

$results | Format-Table -AutoSize
