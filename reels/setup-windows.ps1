# Install the motion studio locally on Windows (skills + libraries + Blender MCP).
# Run from the repo root in PowerShell:
#   powershell -ExecutionPolicy Bypass -File reels\setup-windows.ps1
$ErrorActionPreference = 'Stop'
$repo = Split-Path -Parent $PSScriptRoot
function Need($cmd, $id) {
  if (-not (Get-Command $cmd -ErrorAction SilentlyContinue)) {
    Write-Host "Installing $id ..." -ForegroundColor Cyan
    winget install -e --id $id --accept-source-agreements --accept-package-agreements --silent
  }
}
function RefreshPath { $env:Path = [Environment]::GetEnvironmentVariable('Path','Machine') + ';' + [Environment]::GetEnvironmentVariable('Path','User') }

# 1) Tools
Need node    OpenJS.NodeJS.LTS
Need python  Python.Python.3.12
Need ffmpeg  Gyan.FFmpeg
Need uv      astral-sh.uv
RefreshPath

# 2) Skills -> %USERPROFILE%\.claude\skills (available to Claude Code in every project)
$dst = Join-Path $env:USERPROFILE '.claude\skills'
New-Item -ItemType Directory -Force $dst | Out-Null
Copy-Item -Recurse -Force (Join-Path $repo '.claude\skills\*') $dst
Write-Host "Skills copied to $dst" -ForegroundColor Green

# 3) JS motion libraries + headless browser for rendering
Push-Location (Join-Path $repo 'reels\engine')
npm install
npm install --no-save playwright
npx playwright install chromium
Pop-Location

# 4) Python: MoviePy + Manim
Push-Location (Join-Path $repo 'reels')
python -m venv .venv
.\.venv\Scripts\python -m pip install -U pip
.\.venv\Scripts\pip install -r requirements.txt
Pop-Location

# 5) Blender MCP (03): Blender + add-on file + register the MCP server in Claude Code
if (-not (Test-Path "$env:ProgramFiles\Blender Foundation")) { winget install -e --id BlenderFoundation.Blender --accept-source-agreements --accept-package-agreements --silent }
$addon = Join-Path $env:USERPROFILE 'Downloads\blender_mcp_addon.py'
Invoke-WebRequest 'https://raw.githubusercontent.com/ahujasid/blender-mcp/main/addon.py' -OutFile $addon
if (Get-Command claude -ErrorAction SilentlyContinue) { claude mcp add blender --scope user -- uvx blender-mcp }
Write-Host ''
Write-Host 'Done. Last manual step for Blender:' -ForegroundColor Green
Write-Host "  Blender > Edit > Preferences > Add-ons > Install from disk > $addon , enable 'Blender MCP'"
Write-Host '  then press N in the 3D view > BlenderMCP tab > Connect.'
