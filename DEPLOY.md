# 部署说明

你只有 iPhone + Windows、无 Mac —— 本项目按这个条件设计：
Windows 上运行/部署，iPhone Safari 打开网址 → 添加到主屏幕，
不需要 Mac、不需要 App Store、不需要 Xcode。

## 一、Windows 本地运行

1. 安装 Bun：按 bun 官网（bun.sh）Windows 说明，在 PowerShell 运行其安装命令，
   重开 PowerShell，验证 `bun --version`。
2. 解压源码，在项目目录打开 PowerShell：

   ```powershell
   bun install
   copy .env.example .env
   notepad .env
   bun run build
   bun run start
   ```

   notepad 编辑 .env 填 LLM_API_KEY 后保存。
3. 浏览器打开 localhost 的 3000 端口。
4. 同一 Wi-Fi 下 iPhone 访问：ipconfig 查电脑局域网 IP，Safari 打开该 IP:3000。
   注意局域网 http 不是安全上下文，**iPhone 麦克风/语音识别与 PWA 安装要求 HTTPS**，
   长期用请走公网 HTTPS；局域网只适合临时看界面。防火墙弹窗时允许 Bun 通过。

## 二、公网部署（云服务器 + Docker + HTTPS）

任选云服务器（阿里云/腾讯云轻量、Hetzner 等，1 核 1G 足够），
全部可在 Windows 上用 SSH 工具操作。服务器上先按 Docker 官网装 Docker，然后：

```bash
cd ai-translation-app
cp .env.example .env && nano .env
docker compose up -d --build
curl localhost:3000/api/health
```

.env 务必填 LLM_API_KEY 与 APP_PASSWORD。

### 域名 + HTTPS（iPhone 麦克风/PWA 必需）

Caddy 反向代理自动申请证书：sudo apt install -y caddy，
/etc/caddy/Caddyfile 写：

```
translate.example.com {
    reverse_proxy localhost:3000
}
```

域名 A 记录指向服务器后 sudo systemctl restart caddy。
无域名可用 Cloudflare Tunnel / Tailscale Funnel 暴露 HTTPS。

### 不用 Docker

服务器按 bun 官网装 Bun 后：

```bash
bun install && cp .env.example .env
bun run build
nohup bun run start > app.log 2>&1 &
```

## 三、iPhone 添加到主屏幕（接近原生 App）

1. Safari 打开你的 HTTPS 地址，输入访问密码（如设置了）。
2. 点底部「分享」→「添加到主屏幕」→「添加」。
3. 主屏幕出现「智能翻译」图标，点开为全屏独立窗口（无 Safari 地址栏），
   带启动画面；断网可打开界面壳，翻译需联网。
4. 首次用语音时允许麦克风权限（HTTPS 下才会弹）。

说明：iOS PWA 推送支持有限、后台录音受限，是 Apple 平台限制。

## 四、环境变量（.env）

| 变量 | 必填 | 说明 |
|---|---|---|
| LLM_API_KEY | AI 功能必填 | 模型密钥，只放服务端 |
| LLM_BASE_URL | 否 | 默认 OpenAI 接口地址，可换 DeepSeek/通义/本地网关 |
| LLM_MODEL | 否 | 默认 gpt-4o-mini |
| LLM_VISION_MODEL | 否 | OCR 视觉模型，默认同 LLM_MODEL |
| STT_API_KEY/BASE_URL/MODEL | 否 | 服务端语音识别，默认复用 LLM，whisper-1 |
| WHISPER_BIN/WHISPER_MODEL | 否 | 本地 whisper.cpp，需 ffmpeg |
| TTS_API_KEY/BASE_URL/MODEL/VOICE | 否 | 服务端朗读，默认复用 LLM |
| APP_PASSWORD | 公网强烈建议 | 全站访问密码（任意用户名） |
| PORT/HOST | 否 | 默认 3000 / 0.0.0.0 |
| DATABASE_PATH | 否 | 默认 ./data/app.db |

## 五、运维

- 健康检查：GET /api/health（不泄露密钥）。
- 备份：停服复制 data/app.db，或备份 Docker 卷；也可应用内导出。
- 更新：替换源码后 bun install && bun run build 重启；迁移启动时自动执行。
- 常见问题：翻译报未配置→.env 没填或没重启；OCR 报错→模型不支持图片；
  iPhone 没麦克风→不是 HTTPS 或未授权；朗读无声→先手动点一次播放。
