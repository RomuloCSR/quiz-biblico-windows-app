# Quiz Bíblico - Windows: gera o ícone windows\src\quiz.ico a partir de ui\icone.svg
# (desenha 512 px com o Microsoft Edge e reduz para 16 a 256 px). Mesmo desenho dos outros apps.
# Uso (na raiz do repositório): powershell -ExecutionPolicy Bypass -File ferramentas\gerar-icone-windows.ps1
Add-Type -AssemblyName System.Drawing
$raiz = Split-Path -Parent $PSScriptRoot
$svg  = Join-Path $raiz 'ui\icone.svg'
$edge = "${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe"
$tmp  = Join-Path $env:TEMP 'quiz-icone-windows'
New-Item -ItemType Directory -Force $tmp | Out-Null
$svgTexto = [IO.File]::ReadAllText($svg, [Text.Encoding]::UTF8)
$html = "<!DOCTYPE html><html><head><meta charset='utf-8'><style>html,body{margin:0;background:transparent}" +
        "div{width:512px;height:512px;border-radius:0;overflow:hidden}svg{width:512px;height:512px;display:block}</style></head>" +
        "<body><div>$svgTexto</div></body></html>"
$pagina = Join-Path $tmp 'quadrado.html'
[IO.File]::WriteAllText($pagina, $html, (New-Object Text.UTF8Encoding $false))
$origem = Join-Path $tmp 'quadrado-512.png'
& $edge --headless --disable-gpu --hide-scrollbars --default-background-color=00000000 `
  --user-data-dir="$tmp\perfil" --window-size=512,512 "--screenshot=$origem" ('file:///' + ($pagina -replace '\\', '/')) 2>$null | Out-Null
Start-Sleep -Milliseconds 400
$grande = [Drawing.Image]::FromFile($origem)

function Reduzir([int]$n) {
  $bmp = New-Object Drawing.Bitmap $n, $n, ([Drawing.Imaging.PixelFormat]::Format32bppArgb)
  $g = [Drawing.Graphics]::FromImage($bmp)
  $g.InterpolationMode = [Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
  $g.SmoothingMode = [Drawing.Drawing2D.SmoothingMode]::HighQuality
  $g.PixelOffsetMode = [Drawing.Drawing2D.PixelOffsetMode]::HighQuality
  $g.Clear([Drawing.Color]::Transparent)
  $g.DrawImage($grande, 0, 0, $n, $n)
  $g.Dispose()
  $ms = New-Object IO.MemoryStream
  $bmp.Save($ms, [Drawing.Imaging.ImageFormat]::Png)
  $bmp.Dispose()
  return ,$ms.ToArray()
}

# .ico com imagens PNG dentro (Windows Vista ou mais novo)
$tamanhos = 16, 24, 32, 48, 64, 128, 256
$imgs = @(); foreach ($t in $tamanhos) { $imgs += ,(Reduzir $t) }
$ico = New-Object IO.MemoryStream
$w = New-Object IO.BinaryWriter $ico
$w.Write([uint16]0); $w.Write([uint16]1); $w.Write([uint16]$tamanhos.Count)
$pos = 6 + 16 * $tamanhos.Count
for ($i = 0; $i -lt $tamanhos.Count; $i++) {
  $t = $tamanhos[$i]; $b = if ($t -ge 256) { 0 } else { $t }
  $w.Write([byte]$b); $w.Write([byte]$b); $w.Write([byte]0); $w.Write([byte]0)
  $w.Write([uint16]1); $w.Write([uint16]32); $w.Write([uint32]$imgs[$i].Length); $w.Write([uint32]$pos)
  $pos += $imgs[$i].Length
}
foreach ($d in $imgs) { $w.Write($d) }
$w.Flush()
$destIco = Join-Path $raiz 'windows\src\quiz.ico'
[IO.File]::WriteAllBytes($destIco, $ico.ToArray())
"$destIco  $($ico.Length) bytes"
$grande.Dispose()
