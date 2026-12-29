# -*- coding: utf-8 -*-
"""一键修复并隔离自检 MangoDisk-Slim 问题 41：清完第一页后剩余重复文件组消失且无法继续加载。

根因（基线 ea2f0e99）：
- 第一页只加载 40 组，清掉默认选择后本地列表 groups 变空（[]），
  但模板加载按钮要求 `v-if="hasMore && groups.length"`（groups 为空就不显示），
  空列表提示又是 `v-else-if="!scanning"` 直接显示“没有找到重复文件”。
- 另外 session.rs 的 synchronize_result_session 把返回页的 returned_group_count 写成总组数，
  truncate 到 40 组后页元数据与实际返回条数不一致。

修复：
- md-duplicates.vue：有剩余组（hasMore）时不显示“没有找到重复文件”、加载按钮改为只看 hasMore；
  同时兼容本地已改版（删除后从后端 page(0) 回填，失败再退回本地过滤，保证剩余组一定可达）。
- session.rs：先 truncate 出返回页，再按 response.groups.len() 计算 returned_group_count 与 truncated。

用法：python 一键修复.py
幂等：已修复则跳过修改直接自检（自检用 Node 实跑组件回调与模拟核心分页，不读写真实磁盘文件清理）。
"""

import os
import re
import shutil
import subprocess
import sys
import tempfile

BASE = os.path.dirname(os.path.abspath(__file__))
RUST_REL = os.path.join("src", "src-tauri", "crates", "mangodisk-core", "src", "storage", "duplicates", "session.rs")
VUE_REL = os.path.join("src", "src", "mini", "md-duplicates.vue")

RUST_OLD = '''    result.total_group_count = u64::try_from(result.groups.len()).unwrap_or(u64::MAX);
    result.returned_group_count = u64::try_from(result.groups.len()).unwrap_or(u64::MAX);
    result.truncated = result.returned_group_count < result.total_group_count;

    let mut response = result.clone();
    response.groups.truncate(DUPLICATE_RESULT_PAGE_SIZE);
    Ok(response)'''

RUST_NEW = '''    result.total_group_count = u64::try_from(result.groups.len()).unwrap_or(u64::MAX);

    let mut response = result.clone();
    response.groups.truncate(DUPLICATE_RESULT_PAGE_SIZE);
    let returned = u64::try_from(response.groups.len()).unwrap_or(u64::MAX);
    let truncated = returned < result.total_group_count;
    result.returned_group_count = returned;
    result.truncated = truncated;
    response.returned_group_count = returned;
    response.truncated = truncated;
    Ok(response)'''

RUST_TEST_ANCHOR = "    #[test]\n    fn permanent_delete_validation_preserves_one_file_per_group() {"
RUST_TEST_ADD = '''    #[test]
    fn synchronization_reports_truncated_page_metadata_and_keeps_remaining_pages_loadable() {
        let _operation_lock = test_operation_lock();
        for total_groups in [DUPLICATE_RESULT_PAGE_SIZE, DUPLICATE_RESULT_PAGE_SIZE + 1, 2 * DUPLICATE_RESULT_PAGE_SIZE] {
            let mut fixture = result();
            let template = fixture.groups[0].clone();
            fixture.groups = (0..total_groups)
                .map(|index| {
                    let mut group = template.clone();
                    group.id = format!("group-{index:03}");
                    group.hash = group.id.clone();
                    group.entries.truncate(2);
                    for (copy, entry) in group.entries.iter_mut().enumerate() {
                        entry.path = format!("/fixture/{index}-{copy}.bin");
                    }
                    group.refresh_reclaimable_bytes();
                    group
                })
                .collect();
            fixture.total_group_count = fixture.groups.len() as u64;
            let published = publish_result_session(fixture).expect("publish multi-page fixture");

            let removed_paths: Vec<String> = published.groups
                .iter()
                .map(|group| group.entries[1].path.clone())
                .collect();
            let updated = synchronize_result_session(42, removed_paths)
                .expect("synchronize first-page removals");
            clear_result_session().expect("clear session");

            assert_eq!(updated.total_group_count, total_groups as u64 - published.groups.len() as u64);
            assert_eq!(updated.groups.len(), updated.total_group_count.min(DUPLICATE_RESULT_PAGE_SIZE as u64) as usize);
            assert_eq!(updated.returned_group_count, updated.groups.len() as u64);
            assert_eq!(updated.truncated, updated.total_group_count > DUPLICATE_RESULT_PAGE_SIZE as u64);
        }
    }

''' + RUST_TEST_ANCHOR

# 基线版 md-duplicates.vue 修改（本地列表过滤保留，按钮与空状态不再依赖 groups 非空）
BASE_VUE_REPL = [
    (
        '      <div v-else-if="!scanning" class="f-empty">',
        '      <div v-else-if="!scanning && !hasMore" class="f-empty">',
    ),
    (
        '      <div v-if="hasMore && groups.length" style="display: flex; justify-content: center">',
        '      <div v-if="hasMore" style="display: flex; justify-content: center">',
    ),
    (
        '    if (page.nextOffset === null) totalGroupCount.value = groups.value.length;',
        "    if (typeof page.totalCount === 'number') totalGroupCount.value = page.totalCount;\n"
        '    else if (page.nextOffset === null) totalGroupCount.value = groups.value.length;',
    ),
]

# 本地改版（带 receipt）removeSelected 增加后端回填失败时的本地压缩兜底
LOCAL_VUE_OLD = '''    receipt.value = deleted;
    selected.value = new Set();
    groups.value = [];
    totalGroupCount.value = 0;
    expanded.value = null;
    if (deleted.failed.some(item => item.partial)) {
      scanId.value = 0;
      error.value = '有目录仅部分删除，请重新扫描后核对。';
      return;
    }
    // Core compacts the surviving groups. Refill even when the old page is empty.
    const page = await featureApi.duplicates.page(scanId.value, 0, PAGE_SIZE);
    groups.value = page.groups;
    totalGroupCount.value = page.totalCount;'''

LOCAL_VUE_NEW = '''    receipt.value = deleted;
    const beforeGroups = groups.value;
    const beforeTotal = totalGroupCount.value;
    selected.value = new Set();
    groups.value = [];
    totalGroupCount.value = 0;
    expanded.value = null;
    if (deleted.failed.some(item => item.partial)) {
      scanId.value = 0;
      error.value = '有目录仅部分删除，请重新扫描后核对。';
      return;
    }
    // Core compacts surviving groups; refill from page 0, or compact locally so remaining pages stay reachable.
    try {
      const page = await featureApi.duplicates.page(scanId.value, 0, PAGE_SIZE);
      groups.value = page.groups;
      totalGroupCount.value = typeof page.totalCount === 'number' ? page.totalCount : page.groups.length;
    } catch {
      const removed = new Set(deleted.removedPaths ?? candidates.map(item => item.path));
      const remaining: DuplicateGroup[] = [];
      for (const group of beforeGroups) {
        const entries = group.entries.filter(entry => !removed.has(entry.path));
        if (entries.length < 2) continue;
        const hasProtected = entries.some(entry => entry.deletePolicy === 'protected');
        const reclaimable = hasProtected
          ? entries.filter(entry => entry.deletePolicy === 'cleanable').reduce((sum, entry) => sum + entry.allocatedBytes, 0)
          : entries.reduce((sum, entry) => sum + entry.allocatedBytes, 0) -
            Math.min(...entries.map(entry => entry.allocatedBytes));
        remaining.push({ ...group, entries, reclaimableBytes: reclaimable });
      }
      groups.value = remaining;
      totalGroupCount.value = Math.max(remaining.length, beforeTotal - (beforeGroups.length - remaining.length));
    }'''


def _read(path):
    raw = open(path, "rb").read()
    return raw, raw.decode("utf-8").replace("\r\n", "\n")


def _write(path, raw, text):
    crlf = b"\r\n" in raw
    out = text.replace("\n", "\r\n") if crlf else text
    data = out.encode("utf-8")
    if data != raw:
        with open(path, "wb") as f:
            f.write(data)
        return True
    return False


def apply_patches():
    rpath = os.path.join(BASE, RUST_REL)
    raw, text = _read(rpath)
    if RUST_OLD in text:
        text = text.replace(RUST_OLD, RUST_NEW)
    if "let returned = u64::try_from(response.groups.len())" not in text:
        raise RuntimeError("session.rs 目标片段未匹配，未写入")
    if "fn synchronization_reports_truncated_page_metadata_and_keeps_remaining_pages_loadable" not in text and RUST_TEST_ANCHOR in text:
        text = text.replace(RUST_TEST_ANCHOR, RUST_TEST_ADD)
    if _write(rpath, raw, text):
        print("[已修补] session.rs")
    else:
        print("[跳过] session.rs 已包含修复")

    vpath = os.path.join(BASE, VUE_REL)
    raw, text = _read(vpath)
    if "const hasMore = computed(" not in text:
        raise RuntimeError("md-duplicates.vue 缺少 hasMore，无法自动修补")
    if "receipt.value = deleted;" in text or "const beforeGroups = groups.value;" in text:
        # 本地改版
        if LOCAL_VUE_OLD in text:
            text = text.replace(LOCAL_VUE_OLD, LOCAL_VUE_NEW)
        if "const beforeGroups = groups.value;" not in text:
            raise RuntimeError("本地版 md-duplicates.vue 目标块未匹配")
        # 确保按钮/空状态只看 hasMore
        text = text.replace('<div v-if="hasMore && groups.length"', '<div v-if="hasMore"')
    else:
        # 基线版
        for old, new in BASE_VUE_REPL:
            if new in text:
                continue
            if text.count(old) != 1:
                raise RuntimeError("md-duplicates.vue 基线片段匹配异常：%s" % old[:60])
            text = text.replace(old, new)
    # 通用兜底：若仍残留带 groups.length 的 hasMore 条件或空状态无条件 !scanning
    text = text.replace('<div v-if="hasMore && groups.length"', '<div v-if="hasMore"')
    if _write(vpath, raw, text):
        print("[已修补] md-duplicates.vue")
    else:
        print("[跳过] md-duplicates.vue 已包含修复")


def _extract_func(script, name, is_async=False):
    pat = (r"\basync function %s\s*\(" if is_async else r"\bfunction %s\s*\(") % re.escape(name)
    m = re.search(pat, script)
    if not m:
        raise RuntimeError("未找到函数 %s" % name)
    start = m.start()
    b = script.index("{", m.end())
    depth = 0
    i = b
    in_str = None
    while i < len(script):
        ch = script[i]
        if in_str:
            if ch == "\\":
                i += 2
                continue
            if ch == in_str:
                in_str = None
        else:
            if ch in ("'", '"', "`"):
                in_str = ch
            elif ch == "{":
                depth += 1
            elif ch == "}":
                depth -= 1
                if depth == 0:
                    return script[start:i + 1]
        i += 1
    raise RuntimeError("函数 %s 花括号不匹配" % name)


def selftest():
    vpath = os.path.join(BASE, VUE_REL)
    text = _read(vpath)[1]
    script_m = re.search(r"<script[^>]*>([\s\S]*?)</script>", text)
    script = script_m.group(1)
    fn_code = "\n\n".join([
        _extract_func(script, "defaultSelection"),
        _extract_func(script, "loadMore", is_async=True),
        _extract_func(script, "removeSelected", is_async=True),
    ])

    # 检查模板按钮与空状态条件
    assert '<div v-if="hasMore"' in text, "加载按钮必须只由 hasMore 控制，不能在 groups 为空时隐藏"
    assert 'v-if="hasMore && groups.length"' not in text, "仍残留 groups.length 门控"

    # 构造独立 Node 测试脚本（避免复杂 vm，直接在同一个 JS 作用域内 eval 函数定义）
    node_script = r"""
const assert = require('assert');
const PAGE_SIZE = 40;
const ref = v => ({ value: v });
const computed = fn => ({ get value() { return fn(); } });
const window = { setTimeout: () => 1, clearTimeout: () => {} };
const formatCount = String, formatBytes = String;
const describeFeatureError = e => String(e && e.message || e);

async function runScenario(total, pageBroken) {
  let failNextPage = pageBroken;
  let backend = [];
  for (let g = 0; g < total; g++) {
    backend.push({ id: 'g' + g, reclaimableBytes: 100, entries: [
      { name: 'a', path: `/root/${g}_0.bin`, parentPath: '/root', bytes: 100, allocatedBytes: 100, modifiedAtMs: 1, deletePolicy: 'cleanable' },
      { name: 'b', path: `/root/${g}_1.bin`, parentPath: '/root', bytes: 100, allocatedBytes: 100, modifiedAtMs: 1, deletePolicy: 'cleanable' },
    ] });
  }
  const featureApi = { duplicates: {
    async deletePermanently(scanId, candidates) {
      const rm = new Set(candidates.map(c => c.path));
      const removedPaths = [];
      const next = [];
      for (const grp of backend) {
        for (const e of grp.entries) if (rm.has(e.path)) removedPaths.push(e.path);
        const kept = grp.entries.filter(e => !rm.has(e.path));
        if (kept.length > 1) next.push({ ...grp, entries: kept });
      }
      backend = next;
      return { removedPaths, releasedBytes: removedPaths.length * 100, failed: [] };
    },
    async page(scanId, offset, limit) {
      if (failNextPage) { failNextPage = false; throw new Error('page mock transient failure'); }
      const slice = backend.slice(offset, offset + limit);
      return { scanId, offset, nextOffset: offset + limit < backend.length ? offset + limit : null,
               totalCount: backend.length, groups: slice.map(g => ({ ...g, entries: g.entries.slice() })) };
    }
  } };
  const scanning = ref(false), deleting = ref(false), loadingMore = ref(false);
  const confirmArmed = ref(false);
  let confirmTimer = 0;
  const groups = ref([]), totalGroupCount = ref(0), selected = ref(new Set());
  const scanId = ref(1), error = ref(''), receipt = ref(null), message = ref(''), reclaimableBytes = ref(0);
  const expanded = ref(null);
  const busy = computed(() => scanning.value || deleting.value || loadingMore.value);
  const selectedCount = computed(() => selected.value.size);
  const hasMore = computed(() => groups.value.length < totalGroupCount.value);
  function resetConfirm() { confirmArmed.value = false; }
  function clearResults() { resetConfirm(); scanId.value = 0; groups.value = []; totalGroupCount.value = 0; selected.value = new Set(); }

  eval(FN_PLACEHOLDER);

  groups.value = backend.slice(0, 40).map(g => ({ ...g, entries: g.entries.map(e => ({ ...e })) }));
  totalGroupCount.value = total;
  selected.value = defaultSelection(groups.value);
  await removeSelected();
  await removeSelected();

  const expectedSurviving = Math.max(0, total - 40);
  // 模拟模板条件：空状态提示 v-else-if="!scanning && !hasMore" 不应在还有剩余组时出现
  const emptyShown = !scanning.value && !hasMore.value && groups.value.length === 0;
  assert(!emptyShown || expectedSurviving === 0, `total=${total} broken=${pageBroken}: remaining exist but empty message shown`);
  if (expectedSurviving > 0 && groups.value.length === 0) {
    assert(hasMore.value === true, `total=${total} broken=${pageBroken}: hasMore false despite remaining groups`);
  }

  let guard = 0;
  while (hasMore.value && guard++ < 20) await loadMore();
  assert(groups.value.length === expectedSurviving, `total=${total} broken=${pageBroken}: loaded ${groups.value.length} != expected ${expectedSurviving}`);
  assert(hasMore.value === false, 'hasMore should be false after all loaded');
  return `total=${total}, pageBroken=${pageBroken} -> remaining ${expectedSurviving} 组全部可见`;
}

(async () => {
  const out = [];
  for (const total of [40, 41, 80]) {
    for (const broken of [false, true]) out.push(await runScenario(total, broken));
  }
  console.log(JSON.stringify(out));
})().catch(e => { console.error(e && e.stack || e); process.exit(1); });
"""
    node_script = node_script.replace("eval(FN_PLACEHOLDER);", fn_code)

    node_exe = shutil.which("node")
    if not node_exe:
        raise RuntimeError("找不到 node，无法运行组件回调自检")
    with tempfile.TemporaryDirectory(prefix="mango_dup_test_") as td:
        js_path = os.path.join(td, "test_dup.cts")
        with open(js_path, "w", encoding="utf-8") as f:
            f.write(node_script)
        r = subprocess.run([node_exe, js_path], capture_output=True, text=True, timeout=60)
    if r.returncode != 0:
        raise RuntimeError("Node 回调自检失败：\n%s\n%s" % (r.stdout, r.stderr))
    import json
    for line in json.loads(r.stdout):
        print("[自检通过] 41", line)

    # Rust 侧静态检查元数据来自截断后的 response
    rtext = _read(os.path.join(BASE, RUST_REL))[1]
    assert "response.groups.truncate(DUPLICATE_RESULT_PAGE_SIZE);" in rtext
    assert "let returned = u64::try_from(response.groups.len())" in rtext
    assert "result.returned_group_count = u64::try_from(result.groups.len()).unwrap_or(u64::MAX);" not in rtext
    print("[自检通过] 41 session.rs 同步页元数据与实际截断返回条数一致")


def main():
    apply_patches()
    selftest()
    print("\n全部修复与隔离自检已完成（未触碰真实扫描/删除文件）。")
    return 0


if __name__ == "__main__":
    try:
        sys.exit(main())
    except Exception as e:  # noqa: BLE001
        print("\n修复或自检失败: %s" % e)
        sys.exit(1)
