<#
.SYNOPSIS
    Draws the Hakari mark: a gauge on the brand indigo.
.DESCRIPTION
    Dot-sourced by tools/New-AppIcon.ps1 and tools/New-PackageAssets.ps1. The same artwork as
    the tray icon (src/Hakari.Taskbar/Tray/TrayIconArtwork.cs), the HakariMark style in
    src/Hakari.Surfaces/Themes/Hakari.xaml and site/favicon.svg, on a 64-unit grid.
#>

Add-Type -AssemblyName System.Drawing

$script:MarkGrid = 64.0
$script:MarkCornerRadius = 14.0
$script:MarkBackground = [System.Drawing.ColorTranslator]::FromHtml('#2f4c8c')
$script:MarkDialUsed = [System.Drawing.ColorTranslator]::FromHtml('#b9c8ea')
$script:MarkDialTrack = [System.Drawing.Color]::FromArgb(71, [System.Drawing.Color]::White)

function New-RoundPen([System.Drawing.Color]$color, [float]$width) {
    $pen = New-Object System.Drawing.Pen $color, $width
    $pen.StartCap = 'Round'; $pen.EndCap = 'Round'; $pen.LineJoin = 'Round'
    return $pen
}

function Add-RoundedRectangle($path, [float]$left, [float]$top, [float]$width, [float]$height,
    [float]$radius) {
    $diameter = $radius * 2
    $path.AddArc($left, $top, $diameter, $diameter, 180, 90)
    $path.AddArc($left + $width - $diameter, $top, $diameter, $diameter, 270, 90)
    $path.AddArc($left + $width - $diameter, $top + $height - $diameter, $diameter, $diameter, 0, 90)
    $path.AddArc($left, $top + $height - $diameter, $diameter, $diameter, 90, 90)
    $path.CloseFigure()
}

function Draw-HakariMark([System.Drawing.Graphics]$graphics, [float]$left, [float]$top,
    [float]$size) {
    $state = $graphics.Save()
    $graphics.TranslateTransform($left, $top)
    $graphics.ScaleTransform($size / $script:MarkGrid, $size / $script:MarkGrid)

    $tile = New-Object System.Drawing.Drawing2D.GraphicsPath
    Add-RoundedRectangle $tile 0 0 $script:MarkGrid $script:MarkGrid $script:MarkCornerRadius
    $tileBrush = New-Object System.Drawing.SolidBrush $script:MarkBackground
    $graphics.FillPath($tileBrush, $tile)

    $white = [System.Drawing.Color]::White
    $dial = New-Object System.Drawing.RectangleF 11, 11, 42, 42
    foreach ($arc in @(
            @($script:MarkDialTrack, 135, 270),
            @($script:MarkDialUsed, 135, 135),
            @($white, 270, 56.5))) {
        $pen = New-RoundPen $arc[0] 7
        $graphics.DrawArc($pen, $dial, $arc[1], $arc[2])
        $pen.Dispose()
    }

    $needle = New-RoundPen $white 4
    $graphics.DrawLine($needle, 32, 34, 45, 23)
    $whiteBrush = New-Object System.Drawing.SolidBrush $white
    $graphics.FillEllipse($whiteBrush, 27, 29, 10, 10)
    $bar = New-Object System.Drawing.Drawing2D.GraphicsPath
    Add-RoundedRectangle $bar 22 47 20 5 2.5
    $graphics.FillPath($whiteBrush, $bar)

    $needle.Dispose(); $whiteBrush.Dispose(); $bar.Dispose(); $tileBrush.Dispose(); $tile.Dispose()
    $graphics.Restore($state)
}
