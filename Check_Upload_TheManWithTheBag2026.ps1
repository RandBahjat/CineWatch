$host.UI.RawUI.WindowTitle = "CineWatch 4K Upload Monitor: The Man with the Bag (2026)"
Clear-Host
Write-Host "=========================================================================================" -ForegroundColor Cyan
Write-Host "           CINEWATCH 4K UPLOAD MONITOR: THE MAN WITH THE BAG (2026) 4K UHD" -ForegroundColor Yellow
Write-Host "=========================================================================================" -ForegroundColor Cyan
$logPath = "E:\the_man_with_the_bag_2026_upload.log"
if (-not (Test-Path $logPath)) {
    Write-Host "Waiting for upload log to initialize..." -ForegroundColor Yellow
    while (-not (Test-Path $logPath)) { Start-Sleep -Milliseconds 500 }
}
Get-Content -Path $logPath -Wait -Tail 30
