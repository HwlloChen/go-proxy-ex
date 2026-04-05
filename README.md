# Go Proxy Ex

## 中文说明

Go Proxy Ex 是一个使用 Go 编写的自托管在线网页代理，采用“路径携带目标 URL”的方式转发请求，并通过响应重写与前端注入来代理访问目标网站。

### 项目简介

访问格式示例：

```text
https://proxy.example.moe/https://github.com/
https://proxy.example.moe/https://wikipedia.org/
```

服务端会处理：

- 请求转发
- 重定向改写
- Cookie 改写
- 部分文本响应重写
- HTML 页面注入前端运行时代码

前端运行时代码会继续处理：

- 链接跳转
- `fetch` / `XMLHttpRequest`
- 部分动态资源加载
- 历史记录与部分页面导航行为

### 适用场景

- 临时访问镜像网站
- 通过自有服务器中转访问部分网站
- 研究路径式网页代理的实现方式

### 功能特性

- 自托管部署，不依赖 Cloudflare Worker
- 使用 Go 编写，后端为单一服务
- 使用路径式目标 URL 代理模型
- 支持请求、重定向、Cookie 改写
- 支持 HTML 注入与浏览器侧 URL 改写
- 适合配合 Nginx 和 systemd 部署
- 支持 journald 日志查看

### 快速开始

编译：

```bash
go build -o goproxyex .
```

如果希望在二进制中内嵌编译时间和 git commit，可使用：

```bash
go build -ldflags "-X 'main.BuildTime=$(date -u +%Y-%m-%dT%H:%M:%SZ)' -X 'main.GitCommit=$(git rev-parse --short HEAD)'" -o goproxyex .
```

直接运行：

```bash
./goproxyex --listen :8888
```

也可以指定监听地址和读头超时：

```bash
./goproxyex --listen 127.0.0.1:8888 --read-header-timeout 15s
```

如果希望一键编译并打包发布文件，可使用：

```bash
./build.sh
```

该脚本会：

- 自动注入编译时间和 git commit
- 生成可执行文件 `goproxyex`
- 复制 `README.md`、`LICENSE`、`deploy/`
- 打包为 `dist/go-proxy-ex_时间.tar.gz`

### 部署

Nginx 示例配置：

[`deploy/nginx-proxy.example.moe.conf`](deploy/nginx-proxy.example.moe.conf)

systemd 示例配置：

[`deploy/goproxyex.service`](deploy/goproxyex.service)

安装 systemd 服务：

```bash
sudo cp deploy/goproxyex.service /etc/systemd/system/goproxyex.service
sudo systemctl daemon-reload
sudo systemctl enable --now goproxyex
sudo systemctl status goproxyex
```

查看日志：

```bash
sudo journalctl -u goproxyex -f
```

### 项目结构

```text
.
├── main.go
├── proxy.go
├── go.mod
├── README.md
├── assets/
│   ├── bootstrap.js
│   ├── main_page.html
│   └── proxy_hint.js
└── deploy/
    ├── goproxyex.service
    └── nginx-proxy.example.moe.conf
```

### 注意事项

- 不建议通过该代理登录敏感账号
- 不建议输入密码、支付信息或其他敏感凭证
- 部分网站仍可能因 CSP、JS 混淆、反爬逻辑或复杂前端运行时而异常
- 本项目定位是镜像访问与实验用途，不是安全认证入口

### 已知限制

- WebSocket 和部分实时功能可能无法正常工作
- 强登录态或重脚本网站可能仍需单独兼容
- 动态 chunk 加载和 history 行为在不同站点上可能存在差异

### 致谢

本项目是基于 `cf-proxy-ex` 启发二次创作的, 且前端Hook部分代码大量借用该项目的实现：

- <https://github.com/1234567Yang/cf-proxy-ex>

---

## English

Go Proxy Ex is a self-hosted web proxy written in Go. It uses a path-based target URL format and combines upstream response rewriting with a browser-side runtime injection layer to proxy access to target websites.

### Overview

Example access format:

```text
https://proxy.example.moe/https://github.com/
https://proxy.example.moe/https://wikipedia.org/
```

The server handles:

- request forwarding
- redirect rewriting
- cookie rewriting
- selected text response rewriting
- HTML runtime injection

The browser-side runtime then continues to rewrite:

- link navigation
- `fetch` / `XMLHttpRequest`
- some dynamic resource loading
- history and selected client-side navigation behavior

### Use Cases

- temporary access to mirrored websites
- relaying access to some websites through your own server
- experimenting with path-based web proxy behavior

### Features

- self-hosted deployment without Cloudflare Worker
- written in Go with a single backend service
- path-based target URL routing
- request, redirect, and cookie rewriting
- HTML runtime injection for client-side URL rewriting
- friendly to Nginx and systemd deployment
- journald-friendly logging

### Quick Start

Build:

```bash
go build -o goproxyex .
```

To embed build time and git commit into the binary, use:

```bash
go build -ldflags "-X 'main.BuildTime=$(date -u +%Y-%m-%dT%H:%M:%SZ)' -X 'main.GitCommit=$(git rev-parse --short HEAD)'" -o goproxyex .
```

Run:

```bash
./goproxyex --listen :8888
```

You can also customize the listen address and read-header timeout:

```bash
./goproxyex --listen 127.0.0.1:8888 --read-header-timeout 15s
```

To build and package a release bundle in one step, run:

```bash
./build.sh
```

The script will:

- embed build time and git commit automatically
- build the `goproxyex` binary
- copy `README.md`, `LICENSE`, and `deploy/`
- create a package like `dist/go-proxy-ex_YYYYMMDDTHHMMSSZ.tar.gz`

### Deployment

Example Nginx config:

[`deploy/nginx-proxy.example.moe.conf`](deploy/nginx-proxy.example.moe.conf)

Example systemd unit:

[`deploy/goproxyex.service`](deploy/goproxyex.service)

Install the service:

```bash
sudo cp deploy/goproxyex.service /etc/systemd/system/goproxyex.service
sudo systemctl daemon-reload
sudo systemctl enable --now goproxyex
sudo systemctl status goproxyex
```

View logs:

```bash
sudo journalctl -u goproxyex -f
```

### Project Structure

```text
.
├── main.go
├── proxy.go
├── go.mod
├── README.md
├── assets/
│   ├── bootstrap.js
│   ├── main_page.html
│   └── proxy_hint.js
└── deploy/
    ├── goproxyex.service
    └── nginx-proxy.example.moe.conf
```

### Warnings

- do not use this proxy to log in to sensitive accounts
- do not enter passwords, payment information, or private credentials
- some websites may still break because of CSP, JS obfuscation, anti-bot logic, or complex frontend runtimes
- this project is intended for mirrored access and experimentation, not for secure authentication workflows

### Limitations

- WebSocket and some realtime features may not work correctly
- login-heavy or script-heavy websites may require additional compatibility fixes
- dynamic chunk loading and history behavior can vary across sites

### Credits

This project is inspired by `cf-proxy-ex`, and much of the code for the front-end hooks is borrowed from this project's implementation.:

- <https://github.com/1234567Yang/cf-proxy-ex>
