# TABENAVI menu image updater. Run from project root.
# Downloads reusable Wikimedia Commons thumbnails, records attribution, and updates only shared/catalog.ts.
$ErrorActionPreference = 'Stop'
$root = (Get-Location).Path
$catalog = Join-Path $root 'shared/catalog.ts'
if (-not (Test-Path $catalog)) { throw 'Run this script from the tabenavi project root (shared/catalog.ts not found).' }
$original = [System.IO.File]::ReadAllText($catalog)
if ($original -match 'const menuImagePaths: Record<string, string>') { Write-Host 'Menu image mapping already installed. No changes made.'; exit 0 }
if ($original -notmatch 'function menuPhoto\(name: string, position: number\): string') { throw 'Expected menuPhoto function not found. No changes made.' }
if ($original -notmatch 'image:\s*menuPhoto\(dish, i \+ index\)') { throw 'Expected menuPhoto call not found. No changes made.' }
$backupDir = Join-Path $root ('menu-backup-' + (Get-Date -Format 'yyyyMMdd-HHmmss'))
New-Item -ItemType Directory -Path $backupDir -Force | Out-Null
Copy-Item $catalog (Join-Path $backupDir 'catalog.ts')
$menuDir = Join-Path $root 'client/public/menu'
New-Item -ItemType Directory -Path $menuDir -Force | Out-Null
# Search terms follow the precise menu generation logic in shared/catalog.ts.
$groups = @(
  @{ id='sri-lankan'; dishes=@('Rice and curry Sri Lanka','Kottu roti','Pol sambol','Watalappan','Sri Lankan rice dish','Tea cup') },
  @{ id='nepalese'; dishes=@('Momo dumplings Nepal','Dal bhat Nepal','Chow mein noodles','Sel roti Nepal','Nepalese rice dish','Tea cup') },
  @{ id='filipino'; dishes=@('Chicken adobo Philippines','Lumpia spring rolls','Pancit noodles','Halo halo dessert','Filipino rice dish','Tea cup') },
  @{ id='chinese'; dishes=@('Chinese pan fried dumplings','Mapo tofu','Dan dan noodles','Sesame balls Chinese dessert','Chinese fried rice','Tea cup') },
  @{ id='other'; dishes=@('Tonkotsu ramen','Korean barbecue','Pad Thai','Italian pasta','Pho Vietnamese soup') }
)
# Wikimedia Commons API search. License metadata is saved with the downloaded images.
$api = 'https://commons.wikimedia.org/w/api.php'
$used = New-Object 'System.Collections.Generic.HashSet[string]'
$attributions = New-Object 'System.Collections.Generic.List[object]'
$mapping = [ordered]@{}
$failed = New-Object 'System.Collections.Generic.List[string]'
$webHeaders = @{ 'User-Agent' = 'TabenaviMenuImageSetup/1.0 (educational demo project)' }
function Get-Candidates([string]$query) {
  $parameters = 'action=query&generator=search&gsrnamespace=6&gsrlimit=35&gsrsearch=' + [uri]::EscapeDataString($query + ' filetype:bitmap') + '&prop=imageinfo&iiprop=url%7Cextmetadata&iiurlwidth=640&format=json&formatversion=2'
  try {
    $response = Invoke-RestMethod -Uri ($api + '?' + $parameters) -Headers $webHeaders -TimeoutSec 25
    if ($null -eq $response.query -or $null -eq $response.query.pages) { return @() }
    return @($response.query.pages | Where-Object { $_.imageinfo -and $_.imageinfo[0].thumburl })
  } catch { return @() }
}
function Get-PlainText([object]$value) {
  if ($null -eq $value) { return '' }
  $s = [string]$value.value
  return [regex]::Replace($s, '<[^>]+>', '')
}
Write-Host 'Searching Wikimedia Commons for food photographs. This may take several minutes...'
foreach ($g in $groups) {
  for ($restaurantIndex = 1; $restaurantIndex -le 5; $restaurantIndex++) {
    for ($dishIndex = 0; $dishIndex -lt 6; $dishIndex++) {
      $dishQuery = if ($g.id -eq 'other') {
        if ($dishIndex -eq 0) { $g.dishes[$restaurantIndex - 1] }
        elseif ($dishIndex -eq 1) { 'Asian appetizer food' }
        elseif ($dishIndex -eq 2) { 'Noodle soup food' }
        elseif ($dishIndex -eq 3) { 'Asian dessert' }
        elseif ($dishIndex -eq 4) { 'Rice bowl food' }
        else { 'Tea cup' }
      } else { $g.dishes[$dishIndex] }
      $key = $g.id + '-' + $restaurantIndex + '|' + $dishIndex
      $filename = $g.id + '-' + $restaurantIndex + '-menu-' + ($dishIndex + 1) + '.jpg'
      $destination = Join-Path $menuDir $filename
      # Vary search results; do not reuse the same image across items.
      $candidates = @(Get-Candidates $dishQuery)
      $downloaded = $false
      foreach ($page in $candidates) {
        $info = $page.imageinfo[0]
        $url = [string]$info.thumburl
        if ($used.Contains($url)) { continue }
        # JPG only; avoid SVG/animated images and ambiguous format handling.
        if ($url -notmatch '(?i)\.jpe?g(?:/|\?|$)' -and $url -notmatch '(?i)\.jpe?g') { continue }
        try {
          Invoke-WebRequest -Uri $url -Headers $webHeaders -OutFile $destination -TimeoutSec 35
          if ((Get-Item $destination).Length -lt 3000) { throw 'Image too small' }
          [void]$used.Add($url)
          $mapping[$key] = '/menu/' + $filename
          $meta = $info.extmetadata
          $attributions.Add([pscustomobject]@{
            Item = $key
            File = $filename
            Title = [string]$page.title
            Author = Get-PlainText $meta.Artist
            License = Get-PlainText $meta.LicenseShortName
            Source = [string]$info.descriptionurl
          })
          Write-Host ('[OK] ' + $key + '  ' + $dishQuery)
          $downloaded = $true
          break
        } catch {
          Remove-Item $destination -ErrorAction SilentlyContinue
        }
      }
      if (-not $downloaded) {
        $failed.Add($key + ' (' + $dishQuery + ')')
        Write-Warning ('No suitable photo found for ' + $key + '; original fallback remains.')
      }
    }
  }
}
if ($mapping.Count -eq 0) { throw ('No photos downloaded; catalog.ts unchanged. Backup: ' + $backupDir) }
$lines = New-Object 'System.Collections.Generic.List[string]'
$lines.Add('const menuImagePaths: Record<string, string> = {')
foreach ($entry in $mapping.GetEnumerator()) { $lines.Add(('  "' + $entry.Key + '": "' + $entry.Value + '",')) }
$lines.Add('};')
$lines.Add('')
$insertion = $lines -join "`n"
# Keep the original menuPhoto() fallback intact and add an optional restaurant-specific lookup.
$updated = $original.Replace('function menuPhoto(name: string, position: number): string {',
  $insertion + "`n" + 'function menuPhoto(name: string, position: number, restaurantId?: string, dishIndex?: number): string {' + "`n" +
  '  if (restaurantId !== undefined && dishIndex !== undefined) {' + "`n" +
  '    const custom = menuImagePaths[`${restaurantId}|${dishIndex}`];' + "`n" +
  '    if (custom) return custom;' + "`n" + '  }')
$updated = $updated.Replace('image: menuPhoto(dish, i + index),', 'image: menuPhoto(dish, i + index, `${c.id}-${index + 1}`, i),')
if ($updated -eq $original) { throw 'No code change generated; catalog.ts unchanged.' }
[System.IO.File]::WriteAllText($catalog, $updated, (New-Object System.Text.UTF8Encoding($false)))
$attributions | Export-Csv -Path (Join-Path $menuDir 'IMAGE_CREDITS.csv') -NoTypeInformation -Encoding UTF8
$failed | Set-Content -Path (Join-Path $menuDir 'MISSING_IMAGES.txt') -Encoding UTF8
Write-Host ''
Write-Host ('Done. Downloaded ' + $mapping.Count + ' unique menu images.') -ForegroundColor Green
Write-Host ('Missing: ' + $failed.Count + ' (these retain the existing fallback images).')
Write-Host ('Backup: ' + $backupDir)
Write-Host ('Attribution: ' + (Join-Path $menuDir 'IMAGE_CREDITS.csv'))
Write-Host 'Check the food-photo matches and license terms before publishing.'
Write-Host 'Run: npm run check   and   npm run dev'
