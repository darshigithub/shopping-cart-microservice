[CmdletBinding()]
param(
    [string]$Recipient = '',
    [int]$TimeoutSeconds = 45,
    [string]$EnvFile = ''
)

Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'
$projectRoot = Split-Path $PSScriptRoot -Parent
if (-not $EnvFile) { $EnvFile = Join-Path $projectRoot '.env' }

function Read-DotEnv([string]$Path) {
    if (-not (Test-Path -LiteralPath $Path)) { throw "Environment file not found: $Path" }
    $values = @{}
    foreach ($line in Get-Content -LiteralPath $Path) {
        if ($line -match '^\s*([^#][^=]*)=(.*)$') {
            $values[$matches[1].Trim()] = $matches[2].Trim().Trim('"').Trim("'")
        }
    }
    return $values
}

function Get-TopicOffset {
    $raw = & docker compose exec -T kafka /opt/kafka/bin/kafka-get-offsets.sh `
        --bootstrap-server kafka:9092 --topic user-events 2>$null
    return ($raw | ForEach-Object { [int64](($_ -split ':')[-1]) } | Measure-Object -Sum).Sum
}

$settings = Read-DotEnv $EnvFile
if (-not $Recipient) { $Recipient = $settings['SMTP_FROM'] }
if (-not $Recipient -or $Recipient -notmatch '^[^@]+@[^@]+$') {
    throw 'Pass -Recipient or configure SMTP_FROM with a complete email address.'
}
if ($settings['SMTP_ENABLED'] -ne 'true') {
    throw 'SMTP_ENABLED=true is required for a real email test.'
}

Push-Location $projectRoot
try {
    $before = Get-TopicOffset
    $started = Get-Date
    $payload = @{
        eventId = [guid]::NewGuid().ToString()
        eventType = 'GmailSmokeTest'
        email = $Recipient
        name = 'Cartly Kafka Test'
    } | ConvertTo-Json -Compress

    $payload | & docker compose exec -T kafka /opt/kafka/bin/kafka-console-producer.sh `
        --bootstrap-server kafka:9092 --topic user-events 2>$null
    if ($LASTEXITCODE -ne 0) { throw 'Kafka producer command failed.' }

    $deadline = (Get-Date).AddSeconds($TimeoutSeconds)
    $outcome = 'NO_RESULT'
    while ((Get-Date) -lt $deadline) {
        Start-Sleep -Seconds 3
        $logs = & docker compose logs --since $started.ToUniversalTime().ToString('yyyy-MM-ddTHH:mm:ssZ') `
            notification-service 2>&1 | Out-String
        if ($logs -match 'Notification sent') { $outcome = 'SENT'; break }
        if ($logs -match 'Notification delivery failed') { $outcome = 'FAILED'; break }
        if ($logs -match 'Notification fallback') { $outcome = 'FALLBACK'; break }
    }

    $after = Get-TopicOffset
    [pscustomobject]@{
        KafkaPublish = if ($after -gt $before) { 'PASS' } else { 'FAIL' }
        OffsetIncrease = $after - $before
        GmailDelivery = $outcome
        Recipient = '<redacted>'
    } | Format-List

    if ($outcome -ne 'SENT') {
        throw "Expected Gmail delivery result SENT, received $outcome. Inspect: docker compose logs notification-service"
    }
} finally {
    Pop-Location
}
