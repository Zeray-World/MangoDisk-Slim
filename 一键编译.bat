@echo off
chcp 936 >nul
setlocal EnableExtensions
rem ============================================================
rem  MangoDisk 精简版 —— 一键重新编译
rem
rem  为什么要绕一圈：MinGW 的链接器处理不了中文路径，
rem  所以必须把源码复制到纯英文目录里编译，编译完再把 exe 拷回来。
rem  这个脚本自动完成全部步骤。
rem
rem  换程序图标：替换 src\script.ico，然后双击本脚本。
rem ============================================================

set "ROOT=%~dp0"
set "USE_MDTOOL=0"

rem 工具链：优先用本机约定的 C:\mdtool；没有就用 PATH 上的 cargo / gcc
if exist "C:\mdtool\cargo\bin\cargo.exe" if exist "C:\mdtool\mingw\mingw64\bin\gcc.exe" if exist "C:\mdtool\rustup\toolchains" set "USE_MDTOOL=1"

rem 纯英文工作目录：放在用户目录下，不需要写 C 盘根目录权限
if "%LOCALAPPDATA%"=="" (
  set "SRC=C:\mdsrc"
  set "TARGET=C:\mdbuild-target"
) else (
  set "SRC=%LOCALAPPDATA%\mdbuild-src"
  if exist D:/ (
    set "TARGET=D:\mdbuild-target"
  ) else (
    set "TARGET=%LOCALAPPDATA%\mdbuild-target"
  )
)

echo.
echo [1/6] 检查工具链...
if "%USE_MDTOOL%"=="1" goto tool_ok
where cargo >nul 2>nul
if errorlevel 1 goto no_tool
where gcc >nul 2>nul
if errorlevel 1 (
  echo   使用 PATH 上的 Rust 工具链
) else (
  echo   使用 PATH 上的 Rust 与 GCC 工具链
)
goto tool_done

:tool_ok
echo   工具链就绪：C:\mdtool

:tool_done
echo.
echo [2/6] 同步程序图标...
if not exist "%ROOT%src\script.ico" goto no_icon
copy /y "%ROOT%src\script.ico" "%ROOT%src\src-tauri\icons\icon.ico" >nul
if errorlevel 1 goto fail_icon
echo   已使用 src\script.ico 作为 exe 图标
goto icon_done

:no_icon
echo   [提示] 没找到 src\script.ico，沿用现有图标

:icon_done

echo.
echo [3/6] 构建前端界面...
cd /d "%ROOT%src"
if not exist node_modules (
  call pnpm install --frozen-lockfile --ignore-scripts
  if errorlevel 1 goto fail_pnpm
)
call pnpm check:frontend
if errorlevel 1 goto fail_frontend
call pnpm build:frontend
if errorlevel 1 goto fail_frontend

echo.
echo [4/6] 同步源码到英文路径 %SRC% ...
robocopy "%ROOT%src" "%SRC%" /MIR /XD node_modules .git /NFL /NDL /NJH /NJS /NP >nul
if errorlevel 8 goto fail_copy

echo.
echo [5/6] 编译主程序（首次约 15-25 分钟，之后 1-3 分钟）...
if "%USE_MDTOOL%"=="1" (
  set "RUSTUP_HOME=C:\mdtool\rustup"
  set "CARGO_HOME=C:\mdtool\cargo"
  set "PATH=C:\mdtool\mingw\mingw64\bin;C:\mdtool\cargo\bin;%PATH%"
)
set "CARGO_TARGET_DIR=%TARGET%"
cd /d "%SRC%"
cargo build --locked --release -p mangodisk --features tauri/custom-protocol
if errorlevel 1 goto fail_cargo

echo.
echo [6/6] 复制可执行文件...
if not exist "%TARGET%\release\MangoDisk.exe" goto fail_missing
copy /y "%TARGET%\release\MangoDisk.exe" "%ROOT%MangoDisk-精简版.exe" >nul
echo.
echo   完成：%ROOT%MangoDisk-精简版.exe
echo.
pause
exit /b 0

:no_tool
echo   [失败] 找不到工具链：既没有 C:\mdtool，PATH 里也没有 cargo。
echo   详见 使用说明.md 的“环境重建”一节。
pause
exit /b 1

:fail_icon
echo   [失败] 复制图标失败，请确认 src\script.ico 是可用的 .ico 文件。
pause
exit /b 1

:fail_pnpm
echo   [失败] pnpm install 出错，请确认已安装 Node.js 与 pnpm。
pause
exit /b 1

:fail_frontend
echo   [失败] 前端构建失败，请查看上面的报错。
pause
exit /b 1

:fail_copy
echo   [失败] 源码复制到 %SRC% 失败，请检查权限。
pause
exit /b 1

:fail_cargo
echo   [失败] Rust 编译失败，请查看上面的报错。
pause
exit /b 1

:fail_missing
echo   [失败] 没有找到编译产物 %TARGET%\release\MangoDisk.exe
pause
exit /b 1
