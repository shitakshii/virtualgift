# Generates JPEG ('.jpg' and '.jpeg') versions of the 12 placeholder images
# matching the gradients/labels in the existing SVG files.

Add-Type -AssemblyName System.Drawing

$defs = @(
  @{ id = 1;  c1 = '#ff5e8a'; c2 = '#a96bff'; label = 'Our First Laugh'   },
  @{ id = 2;  c1 = '#6aa9ff'; c2 = '#a96bff'; label = 'Endless Talks'     },
  @{ id = 3;  c1 = '#ffd166'; c2 = '#ff5e8a'; label = 'Adventure Day'     },
  @{ id = 4;  c1 = '#a96bff'; c2 = '#ff8fb3'; label = 'Coffee & Chaos'    },
  @{ id = 5;  c1 = '#ff5e8a'; c2 = '#6aa9ff'; label = 'Inside Jokes'      },
  @{ id = 6;  c1 = '#ffd166'; c2 = '#a96bff'; label = 'Sunset Squad'      },
  @{ id = 7;  c1 = '#6aa9ff'; c2 = '#ff5e8a'; label = 'Game Nights'       },
  @{ id = 8;  c1 = '#a96bff'; c2 = '#ffd166'; label = 'Road Trip'         },
  @{ id = 9;  c1 = '#ff5e8a'; c2 = '#a96bff'; label = 'Loud Laughter'     },
  @{ id = 10; c1 = '#6aa9ff'; c2 = '#a96bff'; label = 'Movie Marathons'   },
  @{ id = 11; c1 = '#ffd166'; c2 = '#ff5e8a'; label = 'Countless Selfies' },
  @{ id = 12; c1 = '#a96bff'; c2 = '#ff8fb3'; label = 'Always Us'         }
)

$outDir = 'c:\Users\ragha\Desktop\friendship\assets\images'

$jpegEncoder = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() |
  Where-Object { $_.MimeType -eq 'image/jpeg' }

function New-JpegImage {
  param($c1Hex, $c2Hex, $label, $filePath)

  $w = 600
  $h = 600
  $bmp = New-Object System.Drawing.Bitmap($w, $h)
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
  $g.TextRenderingHint = [System.Drawing.Text.TextRenderingHint]::AntiAliasGridFit

  try {
    $c1 = [System.Drawing.ColorTranslator]::FromHtml($c1Hex)
    $c2 = [System.Drawing.ColorTranslator]::FromHtml($c2Hex)

    # Diagonal gradient background
    $rect = New-Object System.Drawing.Rectangle(0, 0, $w, $h)
    $brush = New-Object System.Drawing.Drawing2D.LinearGradientBrush(
      $rect,
      $c1,
      $c2,
      [System.Drawing.Drawing2D.LinearGradientMode]::ForwardDiagonal)
    $g.FillRectangle($brush, $rect)

    # White heart emblem
    $heartFont = New-Object System.Drawing.Font('Segoe UI Symbol', 150,
      [System.Drawing.FontStyle]::Bold, [System.Drawing.GraphicsUnit]::Pixel)
    $heartBrush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(235, 255, 255, 255))
    $sfCenter = New-Object System.Drawing.StringFormat
    $sfCenter.Alignment = [System.Drawing.StringAlignment]::Center
    $sfCenter.LineAlignment = [System.Drawing.StringAlignment]::Center
    $heartRect = New-Object System.Drawing.RectangleF(100, 90, 400, 200)
    $g.DrawString([char]0x2665, $heartFont, $heartBrush, $heartRect, $sfCenter)

    # Label text
    $labelFont = New-Object System.Drawing.Font('Segoe UI', 30,
      [System.Drawing.FontStyle]::Regular, [System.Drawing.GraphicsUnit]::Pixel)
    $labelBrush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::White)
    $labelRect = New-Object System.Drawing.RectangleF(40, 350, 520, 60)
    $g.DrawString($label, $labelFont, $labelBrush, $labelRect, $sfCenter)

    # Save as JPEG
    $params = New-Object System.Drawing.Imaging.EncoderParameters(1)
    $params.Param[0] = New-Object System.Drawing.Imaging.EncoderParameter(
      [System.Drawing.Imaging.Encoder]::Quality, [long]88)
    $bmp.Save($filePath, $jpegEncoder, $params)
    Write-Host "Created $filePath"
  }
  finally {
    $g.Dispose()
    $bmp.Dispose()
  }
}

foreach ($d in $defs) {
  New-JpegImage -c1Hex $d.c1 -c2Hex $d.c2 -label $d.label -filePath "$outDir\$($d.id).jpg"
  New-JpegImage -c1Hex $d.c1 -c2Hex $d.c2 -label $d.label -filePath "$outDir\$($d.id).jpeg"
}

Write-Host "All images generated successfully."

