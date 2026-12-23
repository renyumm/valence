<p align="center">
  <strong>VALENCE</strong><br/>
  <em>驱动全公司运行的 AI 交互体系 — 聊天框，撑不起一家公司的运行。</em>
</p>

<p align="center">
  <a href="https://valence.chat">官方网站</a> ·
  <a href="README.md">English</a> ·
  <a href="docs/architecture.md">系统架构</a> ·
  <a href="docs/mcp-apps-protocol.md">MCP Apps 协议规范</a> ·
  <a href="docs/editions.md">开源版与商业版对比</a>
</p>

---

## 为什么做 Valence？

**聊天框撑不起一家公司的运行。** 企业真正缺的不是陪聊助手，而是能 **按分复算、直指原文、守住隐私红线** 的确定性业务工作台：

- **AI 专注意图与编排，确定性引擎负责精准计算**：告别大模型概率算术漂移，输出带公式与原文批注、财务法务敢直接签字的正式底稿。
- **Gen 2 双态 MCP Apps 范式**：从对话流里的 **行内异常摘要卡片（状态 A）** 一键展开至 **全屏专业工作台（状态 B）**，全链路运行于隔离沙箱。
- **本机离线脱敏物理围栏**：真实客商名、税号、敏感金额零字节离机，云端与大模型只见代号，导出底稿本机自动还原。

<p align="center">
  <img src="assets/desktop-collaboration.webp" alt="Valence 桌面端人机协同" width="90%" />
</p>

---

## 开源范围与商业版边界（Open-Core）

本公开仓库是 **Valence 开源核心 SDK、MCP Apps 双态协议规范与可运行本地沙盒示例**（Apache-2.0 协议）。商业版服务端、7 款已投产行业工作台源码、Windows 本机离线脱敏引擎与离线 `.vlic`/`.vwb` 授权体系保留在商业闭源发行版中。

| 模块层级 | 开源版（本仓 · Apache-2.0） | 企业商业版（[valence.chat](https://valence.chat)） |
| --- | :---: | :---: |
| **`@valence/workbench-sdk`**（SEP-1865 JSON-RPC 2.0 握手桥 + 零 `innerHTML` Quiet Precision UI Kit） | ✅ 完整开源 | ✅ 包含 |
| **可运行双态 MCP Apps 演示工作台与本地沙盒宿主**（`examples/reconciliation-starter`） | ✅ 完整开源 | ✅ 包含 |
| **MCP Apps 宿主/插件安全协议规范与三域架构白皮书** | ✅ 完整开源 | ✅ 包含 |
| **7 大已投产官方签名工作台**（进项税核对、银企对账、合同审核起草、合同台账、内审、制度溯源、客商风控） | ❌ 商业闭源 | ✅ 签名 `.vwb` 包 |
| **Windows 本机离线脱敏引擎**（断网识别 + 扫描件 OCR + 导出自动还原 + 跨机密文同步） | 📐 仅架构规范 | ✅ 包含 |
| **企业私有化全栈服务端**（8C16G 起步一键部署、纯 CPU 语音、L3 4.7MB 桌面热更、零代码白标 OEM、离线 `.vlic` 授权与水印溯源） | ❌ 商业闭源 | ✅ 私有化买断 / 单租户托管 |

详细功能对照见 [docs/editions.md](docs/editions.md)。

---

## 60 秒本地跑起来（零外部依赖）

仅需 Node.js ≥ 20，无需 Docker、无需数据库、无需 `npm install`：

```bash
git clone https://github.com/renyumm/valence.git
cd valence

# 1. 运行 @valence/workbench-sdk 与确定性对账示例单元测试
npm test

# 2. 启动交互式双态 MCP Apps 本地沙盒（http://127.0.0.1:4173）
npm start
```

浏览器打开 `http://127.0.0.1:4173`，即可零门槛体验：
1. 隔离 iframe 内的 **三步 `nonce` + `generation` + `MessageChannel` 加密安全握手**；
2. **状态 A · 对话行内卡片**：通过 `@valence/workbench-sdk` 渲染异常摘要与指标条；
3. **状态 B · 全屏确定性工作台**：一键展开整数分位精准复算、多维筛选胶囊与防 XSS 数据表。

---

## 商业版实机界面预览（`Valence v1.6.12`）

<table>
  <tr>
    <td width="50%">
      <img src="assets/workbench-gallery.webp" alt="Valence 实验台与官方市场" /><br/>
      <sub><strong>纯白画廊实验台</strong> — 7 款官方签名工作台 + 企业 IT 自研 MCP 沙盒</sub>
    </td>
    <td width="50%">
      <img src="assets/offline-redaction.webp" alt="Windows 本机离线脱敏" /><br/>
      <sub><strong>本机离线脱敏保护</strong> — 原件 0 字节离机，导出底稿本机自动还原</sub>
    </td>
  </tr>
  <tr>
    <td width="50%">
      <img src="assets/workbench-vat.webp" alt="财税确定性复算工作台" /><br/>
      <sub><strong>确定性双边核对</strong> — 多表按分复算、差异定位与签字底稿导出</sub>
    </td>
    <td width="50%">
      <img src="assets/governance-whitelabel.webp" alt="零代码全品牌白标" /><br/>
      <sub><strong>零代码白标与治理</strong> — 1 分钟全品牌换标，天然适配渠道 OEM 交付</sub>
    </td>
  </tr>
</table>

---

## 三域协同生态（三款单品独立可购）

1. **ION**（[`renyumm/sq-bi`](https://github.com/renyumm/sq-bi)）— 经营本体与可治理 AI-Native BI（版本化指标口径 + 外部情报联动）。
2. **VALENCE**（[`valence.chat`](https://valence.chat)）— 企业中台人机协同与确定性专业工作台（**本项目**）。
3. **REACTOR**（[`renyumm/horae`](https://github.com/renyumm/horae)）— 工业数字孪生与约束帕累托多目标寻优（冷站/微网/排产）。

---

## 企业 2 周真实试点与商务对接

欢迎携带贵司一份真实脱敏样表，预约 20 分钟真机盲测与 2 周真实试点（达标单品立项，未达标零绑定清退）：
- **官网**：[https://valence.chat](https://valence.chat)
- **商务 / 渠道白标 OEM 联系**：`hello@valence.chat`

## 开源许可

本公开仓库内全部代码与文档均遵循 [Apache License 2.0](LICENSE) 开源许可，版权归属与上游致谢详见 [NOTICE](NOTICE)。
