// Static replacement for the WebView2Loader.dll import produced by
// `webview2-com-sys` under the MinGW (GNU) toolchain.
//
// MSVC builds link Microsoft's WebView2LoaderStatic.lib and need no extra
// files. GNU builds link the import library instead, so the executable fails
// to start on any machine that does not have WebView2Loader.dll beside it.
//
// This shim is force-linked into the executable and defines the same five
// loader exports. On first use it extracts the embedded x64 WebView2Loader.dll
// (from the `webview2-com-sys` crate) into the user's local app data and
// forwards every call to it, keeping the single-exe distribution intact.

#ifndef _WIN32_WINNT
#define _WIN32_WINNT 0x0601
#endif

#include <windows.h>

extern const unsigned char mango_webview2_loader_dll[];
extern const unsigned long mango_webview2_loader_dll_len;

typedef HRESULT(WINAPI *CreateCoreWebView2EnvironmentFn)(void *environment_created_handler);
typedef HRESULT(WINAPI *CreateCoreWebView2EnvironmentWithOptionsFn)(
    PCWSTR browser_executable_folder,
    PCWSTR user_data_folder,
    void *environment_options,
    void *environment_created_handler);
typedef HRESULT(WINAPI *GetAvailableCoreWebView2BrowserVersionStringFn)(
    PCWSTR browser_executable_folder,
    LPWSTR *version_info);
typedef HRESULT(WINAPI *GetAvailableCoreWebView2BrowserVersionStringWithOptionsFn)(
    PCWSTR browser_executable_folder,
    void *environment_options,
    LPWSTR *version_info);
typedef HRESULT(WINAPI *CompareBrowserVersionsFn)(PCWSTR version1, PCWSTR version2, int *result);

static INIT_ONCE g_init_once = INIT_ONCE_STATIC_INIT;
static DWORD g_init_error;
static HMODULE g_loader;
static CreateCoreWebView2EnvironmentFn g_create_environment;
static CreateCoreWebView2EnvironmentWithOptionsFn g_create_environment_with_options;
static GetAvailableCoreWebView2BrowserVersionStringFn g_get_available_version;
static GetAvailableCoreWebView2BrowserVersionStringWithOptionsFn g_get_available_version_with_options;
static CompareBrowserVersionsFn g_compare_versions;

static BOOL ensure_directory(const wchar_t *directory) {
    DWORD attributes = GetFileAttributesW(directory);
    if (attributes != INVALID_FILE_ATTRIBUTES && (attributes & FILE_ATTRIBUTE_DIRECTORY) != 0) {
        return TRUE;
    }
    if (CreateDirectoryW(directory, NULL)) {
        return TRUE;
    }
    return GetLastError() == ERROR_ALREADY_EXISTS;
}

static BOOL file_matches_embedded_loader(const wchar_t *path) {
    WIN32_FILE_ATTRIBUTE_DATA info;
    if (!GetFileAttributesExW(path, GetFileExInfoStandard, &info)) {
        return FALSE;
    }
    return info.nFileSizeHigh == 0 && info.nFileSizeLow == (DWORD)mango_webview2_loader_dll_len;
}

// Writes to a unique temporary file first and moves it into place, so
// concurrent launches never observe a partially written DLL.
static BOOL extract_embedded_loader(const wchar_t *directory, const wchar_t *path) {
    wchar_t temp_path[MAX_PATH];
    if (GetTempFileNameW(directory, L"wv2", 0, temp_path) == 0) {
        return FALSE;
    }
    HANDLE file = CreateFileW(
        temp_path,
        GENERIC_WRITE,
        0,
        NULL,
        CREATE_ALWAYS,
        FILE_ATTRIBUTE_NORMAL,
        NULL);
    if (file == INVALID_HANDLE_VALUE) {
        DeleteFileW(temp_path);
        return FALSE;
    }

    const unsigned char *cursor = mango_webview2_loader_dll;
    unsigned long remaining = mango_webview2_loader_dll_len;
    BOOL ok = TRUE;
    while (remaining > 0) {
        DWORD chunk = remaining > 0x100000ul ? 0x100000ul : (DWORD)remaining;
        DWORD written = 0;
        if (!WriteFile(file, cursor, chunk, &written, NULL) || written != chunk) {
            ok = FALSE;
            break;
        }
        cursor += written;
        remaining -= written;
    }
    CloseHandle(file);
    if (!ok) {
        DeleteFileW(temp_path);
        return FALSE;
    }

    if (!MoveFileExW(temp_path, path, MOVEFILE_REPLACE_EXISTING | MOVEFILE_WRITE_THROUGH)) {
        // Another instance may have placed the file first; the size check in
        // the caller decides whether the existing file is usable.
        DeleteFileW(temp_path);
    }
    return TRUE;
}

static BOOL CALLBACK initialize_loader(PINIT_ONCE once, PVOID parameter, PVOID *context) {
    (void)once;
    (void)parameter;
    (void)context;

    wchar_t directory[1024];
    DWORD length = GetEnvironmentVariableW(L"LOCALAPPDATA", directory, 1024);
    if (length == 0 || length >= 1024) {
        length = GetTempPathW(1024, directory);
        if (length == 0 || length >= 1024) {
            g_init_error = ERROR_ENVVAR_NOT_FOUND;
            return FALSE;
        }
    }
    lstrcatW(directory, L"\\app.mangodisk.desktop\\webview2");

    wchar_t path[1024];
    lstrcpynW(path, directory, 1024);
    lstrcatW(path, L"\\WebView2Loader.dll");

    if (!file_matches_embedded_loader(path)) {
        if (!ensure_directory(directory)) {
            g_init_error = GetLastError();
            return FALSE;
        }
        if (!extract_embedded_loader(directory, path)) {
            g_init_error = GetLastError();
            return FALSE;
        }
    }

    HMODULE module = LoadLibraryW(path);
    if (module == NULL) {
        g_init_error = GetLastError();
        return FALSE;
    }

    g_create_environment = (CreateCoreWebView2EnvironmentFn)(void (*)(void))GetProcAddress(
        module,
        "CreateCoreWebView2Environment");
    g_create_environment_with_options = (CreateCoreWebView2EnvironmentWithOptionsFn)(void (*)(void))GetProcAddress(
        module,
        "CreateCoreWebView2EnvironmentWithOptions");
    g_get_available_version = (GetAvailableCoreWebView2BrowserVersionStringFn)(void (*)(void))GetProcAddress(
        module,
        "GetAvailableCoreWebView2BrowserVersionString");
    g_get_available_version_with_options =
        (GetAvailableCoreWebView2BrowserVersionStringWithOptionsFn)(void (*)(void))GetProcAddress(
            module,
            "GetAvailableCoreWebView2BrowserVersionStringWithOptions");
    g_compare_versions = (CompareBrowserVersionsFn)(void (*)(void))GetProcAddress(module, "CompareBrowserVersions");

    if (g_create_environment == NULL || g_create_environment_with_options == NULL ||
        g_get_available_version == NULL || g_get_available_version_with_options == NULL ||
        g_compare_versions == NULL) {
        FreeLibrary(module);
        g_init_error = ERROR_PROC_NOT_FOUND;
        return FALSE;
    }

    g_loader = module;
    return TRUE;
}

static HRESULT loader_failure(void) {
    DWORD error = g_init_error;
    if (error == 0) {
        error = ERROR_MOD_NOT_FOUND;
    }
    return HRESULT_FROM_WIN32(error);
}

static BOOL ensure_loader_ready(void) {
    return InitOnceExecuteOnce(&g_init_once, initialize_loader, NULL, NULL);
}

HRESULT WINAPI CreateCoreWebView2Environment(void *environment_created_handler) {
    if (!ensure_loader_ready()) {
        return loader_failure();
    }
    return g_create_environment(environment_created_handler);
}

HRESULT WINAPI CreateCoreWebView2EnvironmentWithOptions(
    PCWSTR browser_executable_folder,
    PCWSTR user_data_folder,
    void *environment_options,
    void *environment_created_handler) {
    if (!ensure_loader_ready()) {
        return loader_failure();
    }
    return g_create_environment_with_options(
        browser_executable_folder,
        user_data_folder,
        environment_options,
        environment_created_handler);
}

HRESULT WINAPI GetAvailableCoreWebView2BrowserVersionString(
    PCWSTR browser_executable_folder,
    LPWSTR *version_info) {
    if (!ensure_loader_ready()) {
        return loader_failure();
    }
    return g_get_available_version(browser_executable_folder, version_info);
}

HRESULT WINAPI GetAvailableCoreWebView2BrowserVersionStringWithOptions(
    PCWSTR browser_executable_folder,
    void *environment_options,
    LPWSTR *version_info) {
    if (!ensure_loader_ready()) {
        return loader_failure();
    }
    return g_get_available_version_with_options(browser_executable_folder, environment_options, version_info);
}

HRESULT WINAPI CompareBrowserVersions(PCWSTR version1, PCWSTR version2, int *result) {
    if (!ensure_loader_ready()) {
        return loader_failure();
    }
    return g_compare_versions(version1, version2, result);
}
