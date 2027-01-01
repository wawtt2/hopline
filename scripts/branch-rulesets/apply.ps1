<#
.SYNOPSIS
    Apply the branch ruleset(s) declared in this folder to a GitHub repository.

.DESCRIPTION
    Idempotent: creates a ruleset by name, or updates it in place if a ruleset
    with the same name already exists. Never prints the token.

    Token resolution order:
      1. $env:GH_TOKEN / $env:GITHUB_TOKEN
      2. git credential-manager for https://github.com (the same store
         `git` uses for pushes; the password is used as a bearer token)

    Usage:
      .\scripts\branch-rulesets\apply.ps1 -Repo wawtt2/hopline -DryRun
      .\scripts\branch-rulesets\apply.ps1 -Repo wawtt2/hopline

    Requires a token with repo (or admin) scope and admin permission on the
    repository; creating rulesets is an admin-only operation.
#>
param(
    [Parameter(Mandatory = $true)]
    [string]$Repo,

    # Default resolved in the body, not here: $PSScriptRoot is empty
    # inside parameter default expressions.
    [string]$PayloadFile = '',

    [switch]$DryRun
)

$ErrorActionPreference = 'Stop'

if (-not $PayloadFile) {
    $PayloadFile = Join-Path $PSScriptRoot 'main-ruleset.json'
}

if ($Repo -notmatch '^[^/]+/[^/]+$') {
    throw "Invalid -Repo '$Repo'; expected 'owner/repo'."
}

$payload = Get-Content -Raw -LiteralPath $PayloadFile | ConvertFrom-Json
Write-Host "Payload: $PayloadFile"
Write-Host "  name=$($payload.name) target=$($payload.target) enforcement=$($payload.enforcement) rules=$($payload.rules.type -join ',')"
Write-Host "  bypass: $(@($payload.bypass_actors | ForEach-Object { "$($_.actor_type)/$($_.actor_id) bypass_mode=$($_.bypass_mode)" }) -join '; ')"

if ($DryRun) {
    Write-Host 'DryRun: payload validated, no API calls made.'
    return
}

$token = $env:GH_TOKEN
if (-not $token) { $token = $env:GITHUB_TOKEN }
if (-not $token) {
    $credInput = "protocol=https`nhost=github.com`n`n"
    $cred = @($credInput | git credential-manager get 2>$null)
    $pwLine = $cred | Where-Object { $_ -like 'password=*' } | Select-Object -First 1
    if (-not $pwLine) {
        throw 'No token found: set GH_TOKEN (repo scope) or run `git credential-manager get` successfully.'
    }
    $token = $pwLine.Substring('password='.Length)
}

# No X-GitHub-Api-Version header: the payload uses the current `ref_name`
# condition key (renamed from the 2022-11-28 `ref_condition`), so pinning to
# the old API version would reject it.
$headers = @{
    Authorization = "Bearer $token"
    Accept        = 'application/vnd.github+json'
    'User-Agent'  = 'hopline-branch-rulesets'
}
$body = $payload | ConvertTo-Json -Depth 10

# Find an existing ruleset with the same name (idempotent re-runs).
$existing = Invoke-RestMethod -Method Get -Uri "https://api.github.com/repos/$Repo/rulesets" -Headers $headers -TimeoutSec 30
$match = @($existing | Where-Object { $_.name -eq $payload.name }) | Select-Object -First 1

if ($match) {
    Write-Host "Updating existing ruleset id=$($match.id) ..."
    $result = Invoke-RestMethod -Method Put -Uri "https://api.github.com/repos/$Repo/rulesets/$($match.id)" -Headers $headers -ContentType 'application/json' -Body $body -TimeoutSec 30
    Write-Host "Updated: id=$($result.id) name=$($result.name) enforcement=$($result.enforcement)"
} else {
    Write-Host 'Creating ruleset ...'
    $result = Invoke-RestMethod -Method Post -Uri "https://api.github.com/repos/$Repo/rulesets" -Headers $headers -ContentType 'application/json' -Body $body -TimeoutSec 30
    Write-Host "Created: id=$($result.id) name=$($result.name) enforcement=$($result.enforcement)"
}

Write-Host "Verify: https://github.com/$Repo/settings/rules"
