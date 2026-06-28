# 修复 .env.local 配置
$targetFile = "d:\工作\tare\AI 工作台\ai-workbench\.env.local"
$content = Get-Content $targetFile -Raw
$content = $content -replace 'maas-api\.cn-huhehaote-1\.xf-yun\.com', 'maas-api.cn-huabei-1.xf-yun.com'
$content | Set-Content $targetFile -NoNewline
Write-Host "文件已更新"
Get-Content $targetFile | Select-String "DOUBAO_BASE_URL"
