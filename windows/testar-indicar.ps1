# Teste: abre o QuizBiblico.exe, toca em "Indicar o app" (UI Automation) e confere a área de transferência.
param([string]$Exe)
Add-Type -AssemblyName UIAutomationClient, UIAutomationTypes, System.Windows.Forms
Set-Clipboard -Value "vazio"
$p = Start-Process -FilePath $Exe -PassThru
$h = [IntPtr]::Zero
for ($i = 0; $i -lt 40 -and $h -eq [IntPtr]::Zero; $i++) { Start-Sleep -Milliseconds 250; $p.Refresh(); $h = $p.MainWindowHandle }
Start-Sleep -Seconds 4
$raiz = [Windows.Automation.AutomationElement]::FromHandle($h)
$cond = New-Object Windows.Automation.PropertyCondition ([Windows.Automation.AutomationElement]::ControlTypeProperty), ([Windows.Automation.ControlType]::Button)
$botao = $null
foreach ($b in $raiz.FindAll([Windows.Automation.TreeScope]::Descendants, $cond)) {
  if ($b.Current.Name -like "*Indicar o app*") { $botao = $b; break }
}
if (-not $botao) { "BOTAO NAO ACHADO" } else {
  $botao.GetCurrentPattern([Windows.Automation.InvokePattern]::Pattern).Invoke()
  Start-Sleep -Seconds 2
  $txt = Get-Clipboard -Raw
  if ($txt -like "Quiz B*Passatempo B*quiz-biblico-celular-android-apk*quiz-biblico-windows-app*quiz-biblico-aplicativo-linux*biblialivre.app.br/quiz-biblico/*21980934118*") { "COPIAR_OK" } else { "COPIAR_FALHOU: [$txt]" }
  $txt
}
$p.CloseMainWindow() | Out-Null; Start-Sleep -Seconds 2
if (-not $p.HasExited) { Stop-Process -Id $p.Id -Force }
"fechado: $($p.HasExited)"
