# DesktopPet 当前项目状态

更新日期为 2026-12-08（Asia/Shanghai）。入口见[协作指南](../AGENTS.md)、[需求登记](REQUIREMENTS.md)、[界面设计](../DESIGN.md)。

## 当前任务

- [T052／R053](tasks/T052-idle-motion-toggle.md) 在「伙伴 → 桌面行为」增加默认开启的待机动作开关，保存后对所有内置造型生效。实现提交 `e8a0b9e` 已通过本地构建、40 项相关单测和 1 项隔离 Electron 冒烟，待审查。[PR #51](https://github.com/Forest-Wood/DesktopPlay/pull/51)
- [T051／R052](tasks/T051-idle-motion.md) 已合入主线 `796ebd3`，为五款内置桌宠分别加入三组随机待机动作。桌宠空闲 6–15 秒后播放，按住、拖动或打开气泡会立即打断。[PR #50](https://github.com/Forest-Wood/DesktopPlay/pull/50) · [动作预览](previews/T051/idle-actions.webp)
- [T050／R051](tasks/T050-desktop-reliability.md) 的 Codex 路径重新发现、更新取消后重试、拖动设置读取、自定义图片按需加载和菜单计时修复已合入主线 `31e2649`。[PR #49](https://github.com/Forest-Wood/DesktopPlay/pull/49)

- [T049／R050](tasks/T049-release-v230.md) 已发布 [v2.3.0](https://github.com/Forest-Wood/DesktopPlay/releases/tag/v2.3.0)，标签指向主线 `7eb48be`。完整 Windows CI、发布工作流及六项公开附件的下载校验均通过。[发布 PR #47](https://github.com/Forest-Wood/DesktopPlay/pull/47)
- [T047／R048](tasks/T047-gemini-quota-layout.md) 与 [T048／R049](tasks/T048-quick-pet-switch.md) 已通过 [PR #46](https://github.com/Forest-Wood/DesktopPlay/pull/46) 合入主线 `a440330`，提供 Gemini 双列额度气泡与双桌宠快捷切换。

- [T046／R047](tasks/T046-release-v221.md) 已将 T043–T045 发布为补丁版 v2.2.1，发布提交为 `fbd7a8e`。完整 Windows CI 和发布工作流通过，六项公开下载的大小与摘要已复核。[PR #44](https://github.com/Forest-Wood/DesktopPlay/pull/44) · [v2.2.1](https://github.com/Forest-Wood/DesktopPlay/releases/tag/v2.2.1)
- [T044／R045](tasks/T044-remove-argon-quota.md)（实现 `f8c7b16`）。Gemini 气泡、首页、账户页及浏览器演示统一显示周额度与 5 小时额度。Edge 演示通过，真实账户读取待验收。
- [T045／R046](tasks/T045-gpt-quota-numbers.md)（实现 `5491b84`）。GPT 完整与简洁气泡改用数字百分比。
- T044 与 T045 通过 [PR #43](https://github.com/Forest-Wood/DesktopPlay/pull/43) 合入主线 `3a32aea`。整合后构建、15 项相关单测及 4 项隔离 Electron 冒烟通过。完整 CI 捕获的 Codex 测试选择器冲突由 T046 修正。
- [T043／R044](tasks/T043-inverted-bubble-tail.md) 已通过 [PR #42](https://github.com/Forest-Wood/DesktopPlay/pull/42) 合入 `main`（`1e51051`）。修复桌宠倒置且水平镜像时气泡尖角方向，构建、相关 Electron 冒烟和截图目视检查通过。
- [T042／R043](tasks/T042-release-v220.md) 已发布 [v2.2.0](https://github.com/Forest-Wood/DesktopPlay/releases/tag/v2.2.0)（`37e2aad`，[PR #41](https://github.com/Forest-Wood/DesktopPlay/pull/41)，发布工作流 `45034132074`）。
- [T034–T041／R041／R042](tasks/T041-ui-redesign-handoff.md) 已通过 [PR #40](https://github.com/Forest-Wood/DesktopPlay/pull/40) 合入主线 `242a007`，完成设置窗口 6 项导航重设计、首页总览、提醒中心矩阵、人设工作室、伙伴可编辑昵称、桌宠气泡升级、超级调色盘及 `DESIGN.md`／`docs/previews/T041/` 正式交接。
- [T033／R040](tasks/T033-release-v210.md) 已发布 [v2.1.0](https://github.com/Forest-Wood/DesktopPlay/releases/tag/v2.1.0)。[PR #38](https://github.com/Forest-Wood/DesktopPlay/pull/38) 合入主线，标签 `v2.1.0` 指向 `07f774b`。[发布工作流 44549546635](https://github.com/Forest-Wood/DesktopPlay/actions/runs/44549546635) 通过单测、Windows x64 打包、更新运行时与全部六项附件摘要（含 NSIS 与免安装版 `.blockmap`）及公告校验。
- [T032／R039](tasks/T032-incremental-update.md) 已通过 [PR #37](https://github.com/Forest-Wood/DesktopPlay/pull/37) 合入主线 `5b6f13a`，随 v2.1.0 分发：实现 NSIS（`electron-updater` `.blockmap`）与 Portable（流式 Rabin CDC + `64 KiB` Range 合并 + 本地 `programPath` 扫描 + 完整 SHA-256 校验）增量／差分更新、自动回退整包、增量进度与回退 ETA 重置及 6 项 Release 资产校验；并在 `AGENTS.md` 补充前序未提交任务先原分支本地提交再切新分支的隔离规则。
- [T031／R038](tasks/T031-prune-overdefensive-tests.md) 已通过 [PR #36](https://github.com/Forest-Wood/DesktopPlay/pull/36) 合入主线 `9adeb77`：精简 `tests/` 中过度防御与跨层重复测试，将 `update-helper-fixtures.ps1` 的 2 分钟等待超时改为 `-IncludeSlowTimeout` 显式开关，并将“避免过度防御性测试”原则写入 `AGENTS.md` 与 PR 模板。
- [T030／R037](tasks/T030-release-v202.md) 已发布 [v2.0.2](https://github.com/Forest-Wood/DesktopPlay/releases/tag/v2.0.2)。[PR #34](https://github.com/Forest-Wood/DesktopPlay/pull/34) 合入主线，标签 `v2.0.2` 指向 `b36bbc6`。[发布工作流 44531740265](https://github.com/Forest-Wood/DesktopPlay/actions/runs/44531740265) 通过单测、Windows x64 打包、更新运行时与五项附件摘要及公告校验。
- [T029／R036](tasks/T029-update-eta-gemini-completion.md) 已通过 [PR #33](https://github.com/Forest-Wood/DesktopPlay/pull/33) 合入主线 `d7c32c2`，随 v2.0.2 分发。应用内软件更新下载新增平滑速率与预计剩余时间估计；修复 Gemini 任务完成提示气泡在 VS Code 与桌面 App 均未展示的问题；在协作文档新增完成 `T(N)` 清理 `T(N-2)` 临时测试文件的滚动规范。真实 VS Code／App 端完成弹泡待实机验收。
- [T028／R035](tasks/T028-release-v201.md) 已发布 [v2.0.1](https://github.com/Forest-Wood/DesktopPlay/releases/tag/v2.0.1)。[PR #31](https://github.com/Forest-Wood/DesktopPlay/pull/31) 合入主线，标签 `v2.0.1` 指向 `9679547`。[发布工作流 44507457122](https://github.com/Forest-Wood/DesktopPlay/actions/runs/44507457122) 通过打包、更新运行时与五项附件摘要及公告校验。
- [T027／R034](tasks/T027-retention-bubble.md) 已通过 [PR #30](https://github.com/Forest-Wood/DesktopPlay/pull/30) 合入主线 `903dd9e`，随 v2.0.1 修复在“用量小报告”或“陪伴短句”气泡页点击“换角色”时挽留提示词拼接在原页面文案后面的问题。
- [T026／R033](tasks/T026-gemini-ui.md) 已通过 [PR #29](https://github.com/Forest-Wood/DesktopPlay/pull/29) 合入主线 `c101c7e`，随 v2.0.1 提供 Gemini 气泡双列排版、设置页额度卡与状态胶囊、星光紫角色舞台（`gemini-theme`）、三角色并排选择器与左右对称翻转后的经典／手绘两款造型。
- [T025／R032](tasks/T025-release-v200.md) 已发布 v2.0.0。[PR #27](https://github.com/Forest-Wood/DesktopPlay/pull/27) 合入主线，标签指向 `163a87a`。构建、324 项单测、27 项 Electron 测试及两套文件助手验证通过。
- [T024／R031](tasks/T024-gemini-pet.md) 已通过 [PR #26](https://github.com/Forest-Wood/DesktopPlay/pull/26) 合并，随 v2.0.0 提供 Gemini 的两款造型、额度与对话提醒。初版额度已在真实 App 与 agy 对照，真实三端任务提醒仍待验收。

## 主线与发布

- T031 与 T032 随 v2.1.0 分发；T029 随 [v2.0.2](https://github.com/Forest-Wood/DesktopPlay/releases/tag/v2.0.2) 分发；T026 与 T027 随 [v2.0.1](https://github.com/Forest-Wood/DesktopPlay/releases/tag/v2.0.1) 分发；T021 至 T024 随 [v2.0.0](https://github.com/Forest-Wood/DesktopPlay/releases/tag/v2.0.0) 分发。此前 v1.1.0 的发布记录见 [T020](tasks/T020-release-v110.md)。

## 有效限制与后续

- T047／T048 已滚动清理 T045、T046 的临时验证产物与草稿。保留已登记的 T045 工作树。T049 已清理 T047 隔离验证产物，保留 T048 截图。

- 2026-11-12 曾观察到 VS Code 扩展目录更新后旧版桌宠额度读取失败，现场未确认根因。T050 已用隔离程序路径验证重新发现和恢复读取。

- DeepSeek 内置已核实的 2026 假期；后续年份涉及假期的时段和切换时间待核实。峰谷只描述模型调用收费时段，不拆分历史消费；账本兼容和分段规则见 DESIGN。
- [T015](tasks/T015-gpt-attention.md)／[T017](tasks/T017-hook-diagnosis.md)：真实 ChatGPT／VS Code 完整 GUI 矩阵及重新加载会话后的 hook 恢复仍待用户环境验收。隔离协议验证不替代真实客户端验收。
- 原生鼠标间歇偏移仍无根因结论，见 T010／T014／T022；T022 当前实现及基准对照均复现按住时位置偏移，不能用早期单次通过认定已解决。
- 受限 Electron 存在启动超时／AppContainer 环境限制；隔离测试可在沙箱外运行，保持应用 Electron 沙箱启用。测试不得使用真实账户、账本或修改真实客户端设置。
- appId、`%APPDATA%\DesktopPlay` 及安装／portable 共用数据保持兼容。等待与完成提示默认点击前常驻，可按场景设置定时关闭，隐藏／退出清空，不补历史。
- 下一独立任务编号为 T053／R054。
