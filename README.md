# AI 全场景智能翻译（独立部署版）

从 Muse 内部应用完整移植的独立项目：React 前端 + Bun 后端 + SQLite，
**不依赖 Muse 平台**，可部署到你自己的服务器 / 云主机 / Windows 电脑，
iPhone Safari 打开后可「添加到主屏幕」像 App 一样使用（PWA）。

## 功能一览

- 文本翻译：113 种语言、自动检测、风格（自然/正式/礼貌/口语）× 场景
  （日常/商务/旅行/职场/学术/社交/留学）、逐句对照、专业词库强制术语
- 语音对话翻译：双人对话模式、浏览器语音识别 + 服务端转写兜底、自动朗读
- 拍照 OCR 翻译：图片文字识别 + 分段翻译（需视觉模型）
- 实时双语字幕：字幕会话、逐行原文/译文、导出
- 朗读：服务端 TTS（MP3）优先，浏览器自带朗读兜底
- 单词深度解析：dictionaryapi.dev（Wiktionary CC BY-SA）词典 + AI 中文讲解，
  来源明确标注；生词本、每日单词、口语陪练（文字反馈，不伪造发音分数）
- AI 润色 / 纠错 / 地道改写；翻译质量反馈
- 历史记录、收藏、搜索；全部数据一键导出 JSON、按类删除、清空
- PWA：manifest、图标、iOS 启动画面、离线壳（离线可打开界面；
  翻译本身需要联网调用你的模型服务）

完整清单见 [FEATURES.md](FEATURES.md)，隐私说明见 [PRIVACY.md](PRIVACY.md)。

## 快速开始（Windows / macOS / Linux）

需要 [Bun](https://bun.sh) ≥ 1.1（Windows 安装见 DEPLOY.md）。

```powershell
bun install
copy .env.example .env   # 然后编辑 .env，填 LLM_API_KEY 等
bun run build
bun run start            # http://localhost:3000
```

没有配置 `LLM_API_KEY` 时，界面、历史、生词本等本地功能可用；
AI 翻译/OCR/润色会明确提示未配置，**不会用模拟数据冒充翻译**。

## 架构与安全

```
浏览器 (React PWA) ──POST /api/actions──▶ Bun 服务端 ──▶ 你的模型服务商
                                            │  (API Key 只在服务端环境变量)
                                            └─▶ SQLite (data/app.db)
```

- API 密钥只存在于服务端环境变量，前端代码与请求中永不出现。
- 任何 OpenAI 兼容接口可用：OpenAI、DeepSeek、通义千问、Moonshot、
  本地 Ollama/vLLM 网关等（改 `LLM_BASE_URL` / `LLM_MODEL`）。
- 单用户数据模型（与原应用一致，无账号表）；公网部署请设置
  `APP_PASSWORD`，否则任何人拿到网址都能消耗你的额度、查看/删除历史。

## 目录

| 路径 | 说明 |
|---|---|
| `client/src/App.tsx` | 全部前端界面（原应用移植） |
| `client/public/` | PWA manifest、图标、启动画面、Service Worker |
| `server/src/actions.ts` | 全部业务逻辑（翻译/历史/字幕/生词…） |
| `server/src/inference.ts` | LLM 后端代理（密钥隔离、结构化输出校验） |
| `server/src/speech.ts` | 服务端语音识别 / 朗读（远程 API 或本地 whisper.cpp） |
| `server/src/db.ts` / `schema.ts` | SQLite + Drizzle |
| `drizzle/` | 数据库迁移 SQL（启动时自动执行） |
| `tests/` | 无需 API Key 的冒烟测试：`bun test` |

部署细节（Windows 本地、Docker、云服务器 + HTTPS、iPhone 添加到主屏幕）
见 [DEPLOY.md](DEPLOY.md)。数据库结构见 [DATABASE.md](DATABASE.md)。
