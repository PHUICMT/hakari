<#
.SYNOPSIS
    Draws the Hakari mark (a gauge on the brand indigo) into assets/Hakari.ico.
.DESCRIPTION
    The mark comes from tools/HakariMark.ps1 and is drawn at each size, so every size is
    sharp rather than resampled.
    Each entry is stored as PNG, which Windows reads for all sizes.
#>
param(
    [string]$OutputPath = (Join-Path $PSScriptRoot '..\assets\Hakari.ico')
)

$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing

$sizes = 16, 20, 24, 32, 40, 48, 64, 128, 256
. (Join-Path $PSScriptRoot 'HakariMark.ps1')

function New-MarkPng([int]$size) {
    $bitmap = New-Object System.Drawing.Bitmap $size, $size
    $graphics = [System.Drawing.Graphics]::FromImage($bitmap)
    $graphics.SmoothingMode = 'AntiAlias'
    Draw-HakariMark $graphics 0 0 $size
    $stream = New-Object System.IO.MemoryStream
    $bitmap.Save($stream, [System.Drawing.Imaging.ImageFormat]::Png)
    $graphics.Dispose(); $bitmap.Dispose()
    return , $stream.ToArray()
}

$images = foreach ($size in $sizes) { , (New-MarkPng $size) }

$headerBytes = 6
$entryBytes = 16
$output = New-Object System.IO.MemoryStream
$writer = New-Object System.IO.BinaryWriter $output
$writer.Write([uint16]0)
$writer.Write([uint16]1)
$writer.Write([uint16]$sizes.Count)

$offset = $headerBytes + $entryBytes * $sizes.Count
for ($index = 0; $index -lt $sizes.Count; $index++) {
    $size = $sizes[$index]
    $dimension = if ($size -ge 256) { 0 } else { $size }
    $writer.Write([byte]$dimension)
    $writer.Write([byte]$dimension)
    $writer.Write([byte]0)
    $writer.Write([byte]0)
    $writer.Write([uint16]1)
    $writer.Write([uint16]32)
    $writer.Write([uint32]$images[$index].Length)
    $writer.Write([uint32]$offset)
    $offset += $images[$index].Length
}

foreach ($image in $images) { $writer.Write($image) }
$writer.Flush()

$directory = Split-Path $OutputPath -Parent
New-Item -ItemType Directory -Force $directory | Out-Null
[System.IO.File]::WriteAllBytes((Resolve-Path $directory).Path + '\' + (Split-Path $OutputPath -Leaf), $output.ToArray())
Write-Host "Wrote $OutputPath ($($sizes -join ', ') px)"
