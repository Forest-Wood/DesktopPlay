# T052 · 桌宠待机动作开关

2026-12-08，负责人 Codex。关联 [R053](../REQUIREMENTS.md#r053-桌宠待机动作开关t052)。工作目录 `D:\desktop1\DesktopPlay`，任务分支 `feat/T052-idle-motion-toggle`，目标分支 `main`。基准为两项 PR 合入后的 `796ebd3`。开始时工作区干净。实现结果提交为 `e8a0b9e`，已创建 [PR #51](https://github.com/Forest-Wood/DesktopPlay/pull/51)，待审查。

## 云端已合入的功能

| PR | 用户可见的变化 |
| --- | --- |
| [#49](https://github.com/Forest-Wood/DesktopPlay/pull/49) · `31e2649` | 新装 Codex 或扩展升级后可通过刷新重新定位程序，暂时找不到时保留上次额度及更新时间。安装版取消更新下载后可重试同一版本。拖动和吸边直接读取设置，减少账本查询开销；自定义图片按版本加载，余额和更新广播只传图片引用。普通气泡打开「更多」后暂停自动关闭，返回后重新计时。 |
| [#50](https://github.com/Forest-Wood/DesktopPlay/pull/50) · `796ebd3` | 小鲸鱼、GPT 原版、GPT 白龙和两款 Gemini 星猫各有三组待机动作。每次空闲 6–15 秒后播放一组，每轮三组各播一次，跨轮避免连续重复。点击、拖动、打开气泡或隐藏窗口会打断动作。完整动作列表和预览见 [T051](T051-idle-motion.md)。 |

## 开关行为与验收

- 五款内置造型共用「伙伴 → 桌面行为 → 启用待机动作」。开关默认开启，旧配置按同一默认值读取。勾选状态沿用设置页的草稿、放弃和保存机制。
- 关闭并保存后，桌宠立即结束当前动作、取消等待计时并停止呼吸和探头。重新开启后从正常空闲间隔开始播放。Windows 减少动态效果仍然优先，自定义图片和 GIF 沿用导入素材。
- 主进程通过现有设置接口校验并保存布尔值，桌宠窗口订阅同一状态更新。浏览器演示通过本地存储记住选择。

## 本地验证

| 命令或检查 | T052 工作区结果 |
| --- | --- |
| `npm.cmd run build` | 通过类型检查及渲染层、Electron 构建。 |
| `npm.cmd test -- tests/unit/services/desktop-service.test.ts --reporter=dot` | 40 项通过，含关闭状态重新读取、旧配置缺字段默认开启及非法类型拒绝。 |
| `npm.cmd run test:smoke -- tests/smoke/pet-mode.spec.ts -g 'idle gestures' --reporter=line --output=.tmp/T052-idle-motion` | 1 项隔离 Electron 冒烟通过。在设置页实际关闭并保存，确认动作中断且持续静止，再次启用后恢复。覆盖系统减少动态效果并目视核对设置页截图。 |
| `git diff --check` | 通过。 |

滚动清理检查了本工作区的 `.tmp/` 和 `test-results/`，未发现可归属 T050 的临时产物。此次仅运行相关测试，未运行全量测试或安装包验证。下一步为代码审查。
