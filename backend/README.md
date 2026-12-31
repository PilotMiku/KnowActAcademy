# 知行学习进度同步后端

这是可选的 Python WSGI + SQLite 服务。前端在 GitHub Pages 托管题库与全部题图，后端默认只提供学习进度同步，适用于个人或小规模使用。默认没有公开注册入口，由服务器管理员为每位学习者创建单独的同步密钥。还可以单独开启 [AI 学习助手](#ai-学习助手)。

## Docker 部署

需要自有 Linux 服务器、Docker Compose 和一个指向该服务器的 API 域名。以下命令在本 `backend/` 目录执行。

```sh
cp .env.example .env
```

把 `.env` 中的来源改为实际网站**域名**，例如：

```dotenv
ZHIXING_ORIGINS=https://YOUR_NAME.github.io
```

来源不带仓库路径和结尾 `/`。多个来源使用逗号分隔，自定义域名也需要加入。生产环境要求 HTTPS；本机调试允许 `http://127.0.0.1:端口` 或 `http://localhost:端口`。

```sh
docker compose up -d --build
docker compose exec api python app.py --create-user learner-one
```

最后一条命令会输出该学习者的 43 字符随机密钥，仅显示一次。每人单独创建名称和密钥；数据库只保存密钥摘要，不保存原始密钥。密钥具有读取和替换该学习者进度的权限，应交给对应学习者保存，不要写入网页、GitHub 配置或日志。

API 只映射到服务器的 `127.0.0.1:8000`，通过现有 Nginx 或 Caddy 提供 HTTPS。`Caddyfile.example` 给出反向代理配置：替换为你的 API 域名，部署到宿主机 Caddy 配置中。若使用容器化反向代理，应接入同一个 Docker 网络后按服务名代理，不能直接使用代理容器内的 `127.0.0.1`。

服务器确认 `https://你的API域名/v1/health` 返回 `{"ok":true,"service":"zhixing-progress"}` 后，在网站“题库管理 → 连接同步服务器”输入 `https://你的API域名` 和个人密钥。生产域名和证书需要你提供并配置，本地交付没有执行这些线上操作。

撤销密钥并删除该用户服务器进度：

```sh
docker compose exec api python app.py --revoke-user learner-one
```

重建容器不会删除进度，数据保存在 Compose 的 `progress` 命名卷。`docker compose down -v` 会删除该卷，请勿在保留数据时使用。

## 同步行为

| 接口 | 作用 |
| --- | --- |
| `GET /v1/health` | 检查服务是否运行，不返回个人信息 |
| `GET /v1/progress` | 读取当前密钥对应的最新进度与版本 |
| `PUT /v1/progress` | 携带 `If-Match: 上次读取版本` 替换自己的进度 |
| `OPTIONS /v1/progress` | 仅允许已配置来源及所需请求头的跨域预检 |

进度接口使用 `Authorization: Bearer 个人密钥`。首次读取为 `version: 0, payload: null`。成功写入后版本递增。旧版本写入返回 409，要求重新连接后选择恢复或确认上传，不会自动重试覆盖。用户之间按密钥摘要隔离；来源检查之外，每次进度读写都要求有效密钥。

上传 JSON 使用 `zhixing.progress.v1`，包含题库版本与学习状态，普通 JSON 请求最大 10 MiB；新版前端在服务器声明支持后，对较大进度使用 gzip 上传，压缩请求最大 10 MiB、解压后最大 50 MiB。服务在解析 JSON 前限制解压体积，损坏、截断或超限请求不会替换已保存进度。旧服务器继续使用普通 JSON，超过上传上限时前端提示使用备份或升级服务。该服务不支持上传任意文件，也不提供 SQL、静态目录或题库修改接口。SQLite 写入使用事务，返回成功前完成提交。最近 10 次旧进度保存在 `history` 表中，便于管理员在误操作后导出恢复。

## 备份与恢复

管理员应定期备份数据库。SQLite 运行时存在 WAL 文件，不要只复制正在使用的 `.sqlite3` 主文件。可使用 Python 的在线备份 API，在容器内生成一致快照：

```sh
docker compose exec api python -c 'import sqlite3; src=sqlite3.connect("/data/zhixing.sqlite3"); dst=sqlite3.connect("/data/backup.sqlite3"); src.backup(dst); dst.close(); src.close()'
docker compose cp api:/data/backup.sqlite3 ./zhixing-backup.sqlite3
```

数据库备份含所有学习者的进度和鉴权摘要，应保存在私人备份位置。恢复时停止 API，把备份作为 `/data/zhixing.sqlite3` 恢复到卷内，清理停机状态下旧的 `-wal` 和 `-shm` 文件，确认所有者为 UID 10001，再启动服务。

误覆盖后，可在数据库副本中通过 `learners.name` 关联 `history.token_hash`，按 `history.version` 选取历史 `payload`，导出 JSON；先保留本机完整备份，再通过原设备恢复或由管理员以当前版本写回。不要直接修改运行中数据库的版本字段。

如果需要大量用户、公开注册、密码找回或自动多端合并，应另行扩展账号和合并逻辑。当前版本选择明确上传/恢复，优先避免无提示的数据覆盖。

## AI 学习助手

本节介绍「知行服务」模式。答疑和变式题通过知行后端调用兼容 OpenAI Chat Completions 的接口。GitHub Pages 只负责静态网页。服务商 API Key 留在后端，浏览器只使用知行 AI 访问码。请只连接自己信任的后端。

网页也提供[个人 API Key 直连模式](../README.md#ai-学习助手可选)，直接请求使用者指定的模型服务。直连请求不经过本后端，也不消耗知行服务调用额度。服务商需允许该网页来源跨域调用，失败时网页不会自动将密钥转交给其他地址。

### 个人在电脑上使用

1. 在项目根目录按 [本地运行](../README.md#本地运行) 构建网站。Mac 可双击 `启动AI学习助手.command` 同时启动网站与 AI 服务。如果已经运行了 `python3 server.py`，只需在另一个终端运行 `python3 backend/local_ai.py`。
2. 按照服务商说明输入接口根地址（含版本段，例如 `https://api.openai.com/v1`）、一个或多个模型 ID、读图模型 ID 和服务商 API Key。模型 ID 用英文逗号分隔。不用读图可留空。密钥输入时不回显。程序自动拼接 `/chat/completions`，请勿重复填写。只在本机回环地址使用无密钥模型时可以跳过密钥。
3. 打开 `http://127.0.0.1:4188/#/ai`，点「连接」。服务地址默认为 `http://127.0.0.1:8787`，填入终端显示的临时访问码，点击「连接并读取模型」。此步不调用模型。「测试模型」会发送一条简短请求，可能产生费用。
4. 在练习题下点「问 AI」。保持终端开启，结束后用 Ctrl+C 退出。重启个人服务会更换访问码。使用其他端口时，例如 `python3 backend/local_ai.py --origin http://127.0.0.1:8080 --port 8788`，网页来源须与浏览器地址栏的协议、域名和端口一致。

个人服务仅绑定本机回环地址。手机上的 `127.0.0.1` 指手机自身，手机使用请按下节部署 HTTPS 后端。

### 部署到已有服务器

在 `backend/.env` 设置以下变量，保留上文的 `ZHIXING_ORIGINS`。例如从现有站点访问，来源为 `https://pilotmiku.github.io`。不要将实际密钥写入代码、GitHub Pages、示例文件或截图。更新配置后在 `backend` 目录运行 `docker compose up -d --build`。

| 变量 | 用途 |
| --- | --- |
| `ZHIXING_AI_BASE` | 模型服务 HTTPS 根地址，留空关闭 AI 路由 |
| `ZHIXING_AI_KEY` | 服务商 API Key |
| `ZHIXING_AI_TOKEN` | 独立的 AI 访问码，可用 `python3 -c 'import secrets; print(secrets.token_urlsafe(32))'` 生成。请与同步密钥、服务商密钥分开保管 |
| `ZHIXING_AI_MODELS` | 允许选择的文本模型 ID，英文逗号分隔，第一项为默认模型 |
| `ZHIXING_AI_VISION` | 可选，支持图文输入的模型 ID。与文本模型相同时也要显式填写 |
| `ZHIXING_AI_DAILY` | 该服务每天共享的模型调用额度，默认 40 次，UTC 零点重置 |
| `ZHIXING_AI_OUTPUT` | 单次请求的输出 token 上限，默认 3000，范围 128–16000 |

网页中填写**知行后端**的 HTTPS 地址和 AI 访问码。反向代理应允许 POST 和 OPTIONS，支持流式传输，并设置足够的读取超时。AI 路由独立于同步服务，关闭 AI 不影响正常练习。一个部署使用一个 AI 访问码，适合个人或受信任的小组。替换访问码后重建服务即可撤销旧码。请另在模型服务商处设置消费预算。

- `GET /v1/ai/models` 读取本站允许的模型和剩余额度。`POST /v1/ai/test` 调用默认或选定模型测试一次。
- `POST /v1/ai/chat` 逐行返回 JSON。模型服务需支持流式 Chat Completions。有关接口字段可参阅[官方接口说明](https://developers.openai.com/api/reference/resources/chat/subresources/completions/methods/create)。
- `POST /v1/ai/variants` 按题型、目标星级和数量生成题目。单选题预留两次调用，将题干和选项单独交给同一模型再求解一次，答案不一致时整组丢弃。解答题预留一次，供自评。调用前扣减额度，失败或中断也可能已计入。星级是出题目标，所有生成题均待复核。
- 提问仅附带当前题目、知识点、主动勾选的作答与题图、文字补充和本题最近四轮对话摘要。提示模式不带历史。模型提供方可能按照其服务条款处理请求。知行后端只记录每日调用次数，不保存题图或对话。访问码和临时聊天保存在网页内存，刷新或断开后清除。收藏和生成题存于本机浏览器，删除后无法恢复。
- 运行 `npm run test:browser -- tutor-browser` 使用模拟模型验证端到端流程，不需要真实 API Key。
