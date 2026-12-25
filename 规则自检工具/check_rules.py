# -*- coding: utf-8 -*-
"""
MangoDisk 精简版 - 规则安全与一致性一键自检工具
功能：
  1. 校验全部 Windows TOML 规则可解析、ID 唯一、文件名与 ID 一致；
  2. 校验一级「无感清理」底线（safe、非整根删除、>=7 天保留、fileOnly、旧 cc.* 规则带 maxDepth）；
  3. 检测「死规则」（所有根目录都位于 %SystemRoot% / %ProgramFiles% 保护根下、永不参与扫描）；
  4. 校验 rule-text.ts 文案键与 TOML 规则 ID 双向一致；
  5. 校验历史淘汰备份完整性（已淘汰规则不在正式目录，且备份文件存在、SHA-256 匹配）。

只读检查，绝不修改或删除任何规则文件。
"""
from __future__ import annotations

import hashlib
import json
import os
import re
import sys
from pathlib import Path

try:
    import tomllib
except ModuleNotFoundError:
    print("[失败] 需要 Python 3.11 或更高版本（内置 tomllib）。请升级 Python 后重试。")
    sys.exit(2)

HERE = Path(__file__).resolve().parent
PROJECT_ROOT = HERE.parent
RULES_ROOT = (
    PROJECT_ROOT
    / "src" / "src-tauri" / "crates" / "mangodisk-core"
    / "rules" / "filesystem" / "windows"
)
RULE_TEXT_TS = PROJECT_ROOT / "src" / "src" / "mini" / "rule-text.ts"
EXTRA_TEXT_TS = PROJECT_ROOT / "src" / "src" / "mini" / "extra-rule-text.ts"
RETIRE_BACKUP = PROJECT_ROOT / "旧版本备份" / "2026-12-25-无效与停用规则备份"

PROTECTED_PREFIXES = ("${system_root}", "${program_files", "${common_program_files")


def iter_matcher_dicts(node):
    """递归遍历匹配器字典节点。"""
    if isinstance(node, dict):
        yield node
        for v in node.values():
            yield from iter_matcher_dicts(v)
    elif isinstance(node, list):
        for v in node:
            yield from iter_matcher_dicts(v)


def has_age_gate_ge_7(matcher: dict) -> bool:
    """镜像 Rust matcher_has_age_gate：AllOf 任一满足，AnyOf 全部分支满足。"""
    kind = matcher.get("kind")
    if kind == "olderThan":
        return int(matcher.get("days", 0)) >= 7
    items = matcher.get("items", [])
    if kind == "allOf":
        return any(has_age_gate_ge_7(i) for i in items)
    if kind == "anyOf":
        return bool(items) and all(has_age_gate_ge_7(i) for i in items)
    return False


def has_kind_in_allof(matcher: dict, target: str) -> bool:
    if not isinstance(matcher, dict):
        return False
    if matcher.get("kind") == target:
        return True
    if matcher.get("kind") == "allOf":
        return any(has_kind_in_allof(i, target) for i in matcher.get("items", []))
    return False


def extract_text_keys(path: Path) -> set[str]:
    if not path.exists():
        return set()
    text = path.read_text(encoding="utf-8")
    keys = set()
    for m in re.finditer(r'^\s*"([a-z0-9][a-z0-9._-]+)"\s*:\s*\{', text, re.M):
        k = m.group(1)
        if "." in k:
            keys.add(k)
    return keys


def main() -> int:
    print("=" * 64)
    print("MangoDisk 精简版 - 规则安全一键自检（只读，不修改文件）")
    print(f"项目目录：{PROJECT_ROOT}")
    print("=" * 64)

    if not RULES_ROOT.is_dir():
        print(f"[失败] 找不到规则目录：\n  {RULES_ROOT}\n请确认本工具放在项目根目录的“规则自检工具”文件夹内。")
        return 1
    if not RULE_TEXT_TS.is_file():
        print(f"[失败] 找不到文案文件：{RULE_TEXT_TS}")
        return 1

    errors: list[str] = []
    warnings: list[str] = []
    rules_by_id: dict[str, Path] = {}
    tier_counts = {"unnoticeable": 0, "rebuild": 0, "deep": 0}

    for p in sorted(RULES_ROOT.rglob("*.toml")):
        try:
            data = tomllib.loads(p.read_text(encoding="utf-8"))
        except Exception as exc:  # noqa: BLE001 - 给用户的自检工具需要原样展示解析错误
            errors.append(f"TOML 解析失败：{p.relative_to(RULES_ROOT)} -> {exc}")
            continue

        rid = data.get("id", "")
        impact = data.get("impact")
        risk = data.get("risk")
        default_sel = bool(data.get("default_selected", False))
        roots = data.get("roots", [])
        matcher = data.get("matcher", {})
        exec_spec = data.get("execution", {})

        if not rid:
            errors.append(f"缺少 id：{p}")
            continue
        if rid in rules_by_id:
            errors.append(f"规则 ID 重复：{rid}（{p.name} 与 {rules_by_id[rid].name}）")
        rules_by_id[rid] = p

        if p.stem != rid:
            errors.append(f"文件名与规则 ID 不一致：文件 {p.name}，id={rid}")

        # 死规则检测：所有静态根都在保护目录下 -> 永远扫不到
        templates = [str(r.get("template", "")).lower() for r in roots]
        if templates and all(t.startswith(PROTECTED_PREFIXES) for t in templates):
            errors.append(f"死规则（根目录全在系统保护目录，永不扫描）：{rid}")

        if impact == "unnoticeable":
            tier_counts["unnoticeable"] += 1
            if risk != "safe":
                errors.append(f"一级无感规则 risk 不是 safe：{rid}")
            if exec_spec.get("kind") == "deleteWholeRoot":
                errors.append(f"一级无感规则不能整根删除：{rid}")
            if not has_age_gate_ge_7(matcher):
                errors.append(f"一级无感规则缺少 >=7 天保留门槛：{rid}")
            if not has_kind_in_allof(matcher, "fileOnly"):
                errors.append(f"一级无感规则缺少 fileOnly（可能误删同名目录）：{rid}")
            if rid.startswith("cc.") and not has_kind_in_allof(matcher, "maxDepth"):
                errors.append(f"旧 cc.* 一级无感规则缺少 maxDepth 深度上限：{rid}")
            if not default_sel:
                warnings.append(f"一级无感规则未默认勾选：{rid}")
        elif impact == "rebuild":
            tier_counts["rebuild"] += 1
            if default_sel:
                errors.append(f"二级 rebuild 规则被设为默认勾选：{rid}")
        else:
            tier_counts["deep"] += 1
            if default_sel:
                errors.append(f"三级深度规则被设为默认勾选：{rid}")
            if risk == "safe":
                errors.append(f"三级深度规则 impact={impact} 却标为 risk=safe：{rid}")

        if default_sel and impact != "unnoticeable":
            errors.append(f"默认勾选规则不是无感清理：{rid} ({impact})")

    # rule-text.ts 双向一致（文案文件跨平台共享，与 tests/rule-text.test.ts 一致收集 rules/ 下全部平台 TOML ID）
    windows_toml_ids = set(rules_by_id)
    all_platform_toml_ids = set(windows_toml_ids)
    rules_base = RULES_ROOT.parent.parent  # rules/
    for p in rules_base.rglob("*.toml"):
        try:
            rid = tomllib.loads(p.read_text(encoding="utf-8")).get("id")
            if rid:
                all_platform_toml_ids.add(rid)
        except Exception:  # noqa: BLE001 - 非 Windows 规则解析交给对应平台测试
            pass
    rule_keys = extract_text_keys(RULE_TEXT_TS)
    extra_keys = extract_text_keys(EXTRA_TEXT_TS)
    all_text_keys = rule_keys | extra_keys
    # Windows 生效规则必须有中文文案；其余平台规则允许在共享文案表中有文案
    missing_text = sorted(windows_toml_ids - all_text_keys)
    if missing_text:
        errors.append(f"缺少界面文案的 Windows 规则（{len(missing_text)} 条）：{', '.join(missing_text[:10])}")
    orphan_keys = sorted(
        k for k in rule_keys
        if k not in all_platform_toml_ids and not k.startswith(("special.", "project."))
    )
    if orphan_keys:
        errors.append(f"rule-text.ts 存在无对应 TOML 的孤立文案键（{len(orphan_keys)} 条）：{', '.join(orphan_keys[:10])}")
    orphan_extra = sorted(extra_keys - all_platform_toml_ids)
    if orphan_extra:
        errors.append(f"extra-rule-text.ts 存在孤立文案键：{', '.join(orphan_extra[:10])}")

    # 淘汰备份完整性（如果存在该备份目录才检查）
    manifest_path = RETIRE_BACKUP / "manifest.json"
    if manifest_path.is_file():
        manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
        for item in manifest:
            rid = item["id"]
            if rid in windows_toml_ids:
                errors.append(f"已淘汰规则仍存在于正式规则库：{rid}")
            bp = RETIRE_BACKUP / "rules" / item["file"]
            if not bp.is_file():
                errors.append(f"淘汰规则备份文件丢失：{rid} -> {bp.name}")
            else:
                digest = hashlib.sha256(bp.read_bytes()).hexdigest()
                if digest != item.get("sha256"):
                    errors.append(f"淘汰规则备份哈希不匹配（文件被改动）：{rid}")

    total = len(rules_by_id)
    print(f"\n正式规则总数：{total} 条")
    print(f"  一级 · 无感清理：{tier_counts['unnoticeable']} 条")
    print(f"  二级 · 常规重建：{tier_counts['rebuild']} 条")
    print(f"  三级 · 深度清理：{tier_counts['deep']} 条")
    print(f"rule-text.ts 文案键：{len(rule_keys)} 个（另 extra-rule-text.ts {len(extra_keys)} 个）\n")

    if warnings:
        print(f"提示（非致命，共 {len(warnings)} 条）：")
        for w in warnings[:20]:
            print("  [提示]", w)
        print()

    if errors:
        print(f"[自检未通过] 发现 {len(errors)} 个问题：")
        for e in errors:
            print("  [问题]", e)
        print("\n建议：按上面列出的规则 ID / 文案键修正后，重新双击本脚本复检；若验证通过再运行项目根目录的“一键编译.bat”。")
        return 1

    print("[自检通过] 规则边界、默认勾选、死规则过滤、文案双向一致与淘汰备份全部正常！")
    print("提示：完整运行期校验还可执行 cargo test -p mangodisk-core --lib 与 node --test tests/*.test.ts。")
    return 0


if __name__ == "__main__":
    try:
        sys.exit(main())
    except KeyboardInterrupt:
        print("\n[已取消] 用户按 Ctrl+C 中止自检。")
        sys.exit(130)
    except Exception as exc:  # noqa: BLE001 - 一键工具兜底给出明确报错而非闪退无提示
        print(f"\n[自检异常退出] 发生未预期的错误：{exc}")
        sys.exit(2)
