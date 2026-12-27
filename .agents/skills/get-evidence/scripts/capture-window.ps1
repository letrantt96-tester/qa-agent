<#
.SYNOPSIS
  Captures the whole browser window (tab strip, address bar and page) to a PNG.

.DESCRIPTION
  Finds the visible top-level window that belongs to the given browser executable
  (optionally narrowed by a title fragment) and captures it with PrintWindow, which
  works even when other windows cover it. Falls back to a screen copy of the window
  area if PrintWindow returns a blank image. Reads the address bar text through UI
  Automation right before and right after the capture, so the caller can reject a shot
  whose address bar does not show the page URL (e.g. keystrokes landed in it).
  Prints one JSON line with the result.

.EXAMPLE
  powershell -NoProfile -ExecutionPolicy Bypass -File capture-window.ps1 `
    -ExePath C:\...\chrome.exe -Out D:\evidence\shot.png -TitleHint "Shop"
#>
param(
  [Parameter(Mandatory = $true)] [string]$ExePath,
  [Parameter(Mandatory = $true)] [string]$Out,
  [string]$TitleHint = ''
)

$ErrorActionPreference = 'Stop'
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
Add-Type -AssemblyName System.Drawing
Add-Type -AssemblyName UIAutomationClient, UIAutomationTypes

Add-Type -TypeDefinition @'
using System;
using System.Collections.Generic;
using System.Runtime.InteropServices;
using System.Text;

public static class WinCapture {
  [StructLayout(LayoutKind.Sequential)]
  public struct RECT { public int Left, Top, Right, Bottom; }

  public delegate bool EnumProc(IntPtr hWnd, IntPtr lParam);

  [DllImport("user32.dll")] public static extern bool EnumWindows(EnumProc cb, IntPtr lParam);
  [DllImport("user32.dll")] public static extern bool IsWindowVisible(IntPtr hWnd);
  [DllImport("user32.dll")] public static extern bool IsIconic(IntPtr hWnd);
  [DllImport("user32.dll", CharSet = CharSet.Unicode)] public static extern int GetWindowText(IntPtr hWnd, StringBuilder s, int n);
  [DllImport("user32.dll", CharSet = CharSet.Unicode)] public static extern int GetClassName(IntPtr hWnd, StringBuilder s, int n);
  [DllImport("user32.dll")] public static extern uint GetWindowThreadProcessId(IntPtr hWnd, out uint pid);
  [DllImport("user32.dll")] public static extern bool GetWindowRect(IntPtr hWnd, out RECT r);
  [DllImport("user32.dll")] public static extern bool PrintWindow(IntPtr hWnd, IntPtr hdc, uint flags);
  [DllImport("user32.dll")] public static extern bool SetProcessDPIAware();
  [DllImport("dwmapi.dll")] public static extern int DwmGetWindowAttribute(IntPtr hWnd, int attr, out RECT r, int size);

  public static List<IntPtr> TopLevelWindows() {
    var list = new List<IntPtr>();
    EnumWindows(delegate (IntPtr h, IntPtr l) { list.Add(h); return true; }, IntPtr.Zero);
    return list;
  }

  public static string Text(IntPtr h) { var sb = new StringBuilder(512); GetWindowText(h, sb, sb.Capacity); return sb.ToString(); }
  public static string ClassOf(IntPtr h) { var sb = new StringBuilder(256); GetClassName(h, sb, sb.Capacity); return sb.ToString(); }
}
'@

# Work in physical pixels so window rectangles match the captured bitmap on scaled displays.
[void][WinCapture]::SetProcessDPIAware()

$target = [System.IO.Path]::GetFullPath($ExePath)
$candidates = @()
foreach ($h in [WinCapture]::TopLevelWindows()) {
  if (-not [WinCapture]::IsWindowVisible($h) -or [WinCapture]::IsIconic($h)) { continue }
  if ([WinCapture]::ClassOf($h) -ne 'Chrome_WidgetWin_1') { continue }
  $title = [WinCapture]::Text($h)
  if ([string]::IsNullOrWhiteSpace($title)) { continue }
  $procId = [uint32]0
  [void][WinCapture]::GetWindowThreadProcessId($h, [ref]$procId)
  try { $exe = (Get-Process -Id $procId).MainModule.FileName } catch { continue }
  if (-not [string]::Equals($exe, $target, [System.StringComparison]::OrdinalIgnoreCase)) { continue }
  $candidates += [pscustomobject]@{ Handle = $h; Title = $title }
}

if ($TitleHint) {
  $narrowed = @($candidates | Where-Object { $_.Title.Contains($TitleHint) })
  if ($narrowed.Count -gt 0) { $candidates = $narrowed }
}
if ($candidates.Count -eq 0) { throw "No visible browser window found for $target" }
if ($candidates.Count -gt 1) {
  $titles = ($candidates | ForEach-Object { $_.Title }) -join ' | '
  throw "More than one browser window matches; close the others or pass a more specific -TitleHint. Windows: $titles"
}
$hwnd = $candidates[0].Handle

# Outer rectangle includes the invisible resize border; the DWM frame is what the user sees.
$outer = New-Object WinCapture+RECT
[void][WinCapture]::GetWindowRect($hwnd, [ref]$outer)
$frame = New-Object WinCapture+RECT
$hr = [WinCapture]::DwmGetWindowAttribute($hwnd, 9, [ref]$frame, 16)  # DWMWA_EXTENDED_FRAME_BOUNDS
if ($hr -ne 0) { $frame = $outer }

$ow = $outer.Right - $outer.Left; $oh = $outer.Bottom - $outer.Top
$fw = $frame.Right - $frame.Left; $fh = $frame.Bottom - $frame.Top

function Test-Blank([System.Drawing.Bitmap]$bmp) {
  $dark = 0; $total = 0
  for ($x = 0; $x -lt $bmp.Width; $x += [Math]::Max(1, [int]($bmp.Width / 24))) {
    for ($y = 0; $y -lt $bmp.Height; $y += [Math]::Max(1, [int]($bmp.Height / 24))) {
      $p = $bmp.GetPixel($x, $y); $total++
      if ($p.R -lt 8 -and $p.G -lt 8 -and $p.B -lt 8) { $dark++ }
    }
  }
  return ($dark / [Math]::Max(1, $total)) -gt 0.97
}

function Get-AddressBarText([IntPtr]$h) {
  # Chrome's omnibox is a UI Automation Edit element with class OmniboxViewViews (same in every UI language).
  $ae = [System.Windows.Automation.AutomationElement]
  $cond = New-Object System.Windows.Automation.PropertyCondition($ae::ClassNameProperty, 'OmniboxViewViews')
  $edit = $ae::FromHandle($h).FindFirst([System.Windows.Automation.TreeScope]::Descendants, $cond)
  if (-not $edit) { return $null }
  return $edit.GetCurrentPattern([System.Windows.Automation.ValuePattern]::Pattern).Current.Value
}

$addressBefore = Get-AddressBarText $hwnd
$method = 'PrintWindow'
$full = New-Object System.Drawing.Bitmap $ow, $oh
$g = [System.Drawing.Graphics]::FromImage($full)
$hdc = $g.GetHdc()
$ok = [WinCapture]::PrintWindow($hwnd, $hdc, 2)  # PW_RENDERFULLCONTENT
$g.ReleaseHdc($hdc); $g.Dispose()

$crop = New-Object System.Drawing.Rectangle ($frame.Left - $outer.Left), ($frame.Top - $outer.Top), $fw, $fh
$shot = $full.Clone($crop, $full.PixelFormat)
$full.Dispose()

if (-not $ok -or (Test-Blank $shot)) {
  # Fallback: copy the window area from the screen. Only correct if nothing covers the window.
  $shot.Dispose()
  $method = 'CopyFromScreen'
  $shot = New-Object System.Drawing.Bitmap $fw, $fh
  $g = [System.Drawing.Graphics]::FromImage($shot)
  $g.CopyFromScreen($frame.Left, $frame.Top, 0, 0, (New-Object System.Drawing.Size $fw, $fh))
  $g.Dispose()
}
$addressAfter = Get-AddressBarText $hwnd

$outPath = [System.IO.Path]::GetFullPath($Out)
[void][System.IO.Directory]::CreateDirectory([System.IO.Path]::GetDirectoryName($outPath))
$shot.Save($outPath, [System.Drawing.Imaging.ImageFormat]::Png)
$shot.Dispose()

[pscustomobject]@{
  file = $outPath; title = $candidates[0].Title; width = $fw; height = $fh; method = $method
  addressBefore = $addressBefore; addressAfter = $addressAfter
} | ConvertTo-Json -Compress
