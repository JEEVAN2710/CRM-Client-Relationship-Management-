$login = Invoke-RestMethod -Uri 'http://localhost:8080/api/auth/login' -Method Post -ContentType 'application/json' -Body '{"email":"hr.manager@crm.com","password":"password"}'
$token = $login.data.token
$body = '{"leaveType":"PAID_LEAVE", "startDate":"2026-08-10", "endDate":"2026-08-11", "halfDay":false, "reason":"Vacation"}'
try {
  Invoke-RestMethod -Uri 'http://localhost:8080/api/hr/leave/apply' -Method Post -ContentType 'application/json' -Headers @{Authorization="Bearer $token"} -Body $body
} catch {
  $stream = $_.Exception.Response.GetResponseStream()
  $reader = New-Object System.IO.StreamReader($stream)
  $jsonStr = $reader.ReadToEnd()
  $json = ConvertFrom-Json $jsonStr
  Write-Host "Error:" $json.error
  Write-Host "Message:" $json.message
  Write-Host "Trace:" $json.trace
}
