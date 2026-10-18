# まとめ/index.html のロードマップのデータを、学習フォルダー（基礎/ など）の内容から更新します。
# .githooks/pre-commit からコミットのたびに呼び出されます。手動で実行することもできます。
#   powershell -NoProfile -ExecutionPolicy Bypass -File .githooks/update-matome.ps1
#
# 更新ルール
# ・roadmap.json の段階（stages）ごとに、フォルダー内の「番号.章名/main.js」を章として読み取る
# ・main.js の節見出しと「まとめ」節の箇条書き（// ・...）を取り出す
# ・一番新しい章を「学習中」、それより前の章を「完了」、フォルダーがない予定の章を「未着手」とする
# ・index.html は <script id="roadmap-data"> の JSON だけを書き換える（実務メモなど手書きの部分は変更しない）

$ErrorActionPreference = 'Stop'
$utf8 = New-Object System.Text.UTF8Encoding $false

$root = Split-Path -Parent $PSScriptRoot
$matomeDirName = 'まとめ'
$matomeDir = Join-Path $root $matomeDirName
$roadmapJsonPath = Join-Path $matomeDir 'roadmap.json'
$htmlPath = Join-Path $matomeDir 'index.html'

function Read-Text([string]$path) {
  return ([IO.File]::ReadAllText($path, $utf8)) -replace "`r`n", "`n"
}

function Write-TextIfChanged([string]$path, [string]$text) {
  $old = if (Test-Path -LiteralPath $path) { Read-Text $path } else { $null }
  if ($old -ne $text) {
    [IO.File]::WriteAllText($path, $text, $utf8)
    Write-Host "[matome] updated: $([IO.Path]::GetFileName($path))"
  }
}

# main.js から節見出しと「まとめ」の箇条書きを取り出す
function Get-ChapterInfo([string]$mainJsPath) {
  $text = Read-Text $mainJsPath
  $sections = New-Object System.Collections.ArrayList
  $summary = New-Object System.Collections.ArrayList
  $headers = [regex]::Matches($text, '(?m)^/\* -{10,}\n\s+(\d+)\.\s+(.+?)\s*\n-{10,} \*/')

  for ($i = 0; $i -lt $headers.Count; $i++) {
    $title = $headers[$i].Groups[2].Value
    if ($title -eq 'まとめ') {
      $start = $headers[$i].Index + $headers[$i].Length
      $end = if ($i + 1 -lt $headers.Count) { $headers[$i + 1].Index } else { $text.Length }
      $body = $text.Substring($start, $end - $start)
      foreach ($line in [regex]::Matches($body, '(?m)^// ・(.+)$')) {
        [void]$summary.Add($line.Groups[1].Value.Trim())
      }
    } else {
      [void]$sections.Add($title)
    }
  }

  return @{ sections = @($sections); summary = @($summary) }
}

# 「番号.章名/main.js」の形のフォルダーを探す
function Get-ExistingChapters([string]$stageDir) {
  $result = @{}
  $stagePath = Join-Path $root $stageDir
  if (-not (Test-Path -LiteralPath $stagePath)) {
    return $result
  }
  foreach ($folder in Get-ChildItem -LiteralPath $stagePath -Directory) {
    $mainJs = Join-Path $folder.FullName 'main.js'
    if ($folder.Name -match '^(\d+)\.(.+)$' -and (Test-Path -LiteralPath $mainJs)) {
      $result[[int]$Matches[1]] = @{ title = $Matches[2]; name = $folder.Name; mainJs = $mainJs }
    }
  }
  return $result
}

# -------------------------------------------------------------
# 1. 段階と章の一覧を作る
# -------------------------------------------------------------
$roadmap = (Read-Text $roadmapJsonPath) | ConvertFrom-Json

# roadmap.json にない学習フォルダーがあれば、段階として後ろに追加する
$stageDefs = New-Object System.Collections.ArrayList
foreach ($stage in $roadmap.stages) {
  [void]$stageDefs.Add($stage)
}
$knownDirs = @($roadmap.stages | ForEach-Object { $_.dir })
$ignoredDirs = @('.git', '.githooks', $matomeDirName)
foreach ($dir in Get-ChildItem -LiteralPath $root -Directory | Sort-Object Name) {
  if ($knownDirs -contains $dir.Name -or $ignoredDirs -contains $dir.Name) {
    continue
  }
  if ((Get-ExistingChapters $dir.Name).Count -gt 0) {
    [void]$stageDefs.Add([pscustomobject]@{ dir = $dir.Name; title = $dir.Name; goal = ''; chapters = @() })
  }
}

$stages = New-Object System.Collections.ArrayList
$lastExisting = $null

foreach ($stageDef in $stageDefs) {
  $planned = @{}
  foreach ($chapter in @($stageDef.chapters)) {
    if ($chapter) {
      $planned[[int]$chapter.no] = $chapter
    }
  }
  $existing = Get-ExistingChapters $stageDef.dir
  $numbers = @(@($planned.Keys) + @($existing.Keys) | Sort-Object -Unique)

  $chapters = New-Object System.Collections.ArrayList
  foreach ($no in $numbers) {
    if ($existing.ContainsKey($no)) {
      $found = $existing[$no]
      $info = Get-ChapterInfo $found.mainJs
      $chapter = [ordered]@{
        no = $no
        title = $found.title
        status = 'done'
        path = "$($stageDef.dir)/$($found.name)"
        sections = $info.sections
        summary = $info.summary
        topics = @()
      }
      $lastExisting = $chapter
    } else {
      $plan = $planned[$no]
      $topics = if ($plan.topics) { @($plan.topics) } else { @() }
      $chapter = [ordered]@{
        no = $no
        title = $plan.title
        status = 'todo'
        path = ''
        sections = @()
        summary = @()
        topics = $topics
      }
    }
    [void]$chapters.Add($chapter)
  }

  [void]$stages.Add([ordered]@{
    dir = $stageDef.dir
    title = $stageDef.title
    goal = if ($stageDef.goal) { $stageDef.goal } else { '' }
    chapters = @($chapters)
  })
}

if ($lastExisting) {
  $lastExisting.status = 'current'
}

# -------------------------------------------------------------
# 2. index.html のデータを更新する
# -------------------------------------------------------------
$data = [ordered]@{
  title = $roadmap.title
  stages = @($stages)
}
$json = ConvertTo-Json -InputObject $data -Depth 10 -Compress
$html = Read-Text $htmlPath
$html = [regex]::Replace(
  $html,
  '(?s)(<script id="roadmap-data" type="application/json">).*?(</script>)',
  { param($m) $m.Groups[1].Value + $json + $m.Groups[2].Value }
)

Write-TextIfChanged $htmlPath $html
