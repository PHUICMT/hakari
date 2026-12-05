<#
.SYNOPSIS
    Draws the MSIX tile and logo pictures from the Hakari mark into packaging/msix/Assets.
.DESCRIPTION
    The gauge mark from tools/HakariMark.ps1, drawn at each picture's size (at
    twice the base size, which Windows scales down for 100% displays). Square pictures are the
    mark itself; the wide tile centres it on a transparent background.
#>
param(
    [string]$OutputDirectory = (Join-Path $PSScriptRoot '..\packaging\msix\Assets')
)

$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing

. (Join-Path $PSScriptRoot 'HakariMark.ps1')

function Save-Picture([string]$name, [int]$width, [int]$height, [float]$markShare) {
    $bitmap = New-Object System.Drawing.Bitmap $width, $height
    $graphics = [System.Drawing.Graphics]::FromImage($bitmap)
    $graphics.SmoothingMode = 'AntiAlias'
    $graphics.Clear([System.Drawing.Color]::Transparent)
    $size = [Math]::Min($width, $height) * $markShare
    Draw-HakariMark $graphics (($width - $size) / 2) (($height - $size) / 2) $size
    $graphics.Dispose()
    $bitmap.Save((Join-Path $OutputDirectory $name), [System.Drawing.Imaging.ImageFormat]::Png)
    $bitmap.Dispose()
}

New-Item -ItemType Directory -Force $OutputDirectory | Out-Null
Save-Picture 'StoreLogo.png' 100 100 1.0
Save-Picture 'Square44x44Logo.png' 88 88 1.0
Save-Picture 'Square150x150Logo.png' 300 300 0.66
Save-Picture 'Wide310x150Logo.png' 620 300 0.66
Write-Output "Wrote package pictures to $OutputDirectory"
