# 远端 clone 原始验证日志（提交 7f9564）

在 2026-12-26，从公开仓库 <https://github.com/laisy25/clawhunt-12913> 以 `main` 分支 clone 提交 `7f9564373134edfefa9c3470c04cae7b98eed9d6`，在其 `solution/` 中执行：

```powershell
npm ci
npm test
npm run build
npm run test:e2e
```

以及支持的 Node 20.19.0 分支：

```powershell
node --test tests/data.test.js
node node_modules/vite/bin/vite.js build
```

本目录保存该次运行的原始输出（已统一为 UTF-8/LF，去掉 ANSI 配色）。结果摘要：

- Node 24.14.0：`npm ci` 20 包；单测 11/11；构建成功；E2E 11/11（24.8s）。
- Node 20.19.0：单测 11/11；Vite 构建成功。
- 与 `artifacts/` 中较早一次本地运行相比，E2E 用时可能不同（26.0s vs 24.8s）；这是两次独立运行，测试用例与结果一致。

上述日志对应 `7f9564`。之后交付 HEAD 只调整 Node 引擎声明、文档和归档这些日志，功能源码与输入数据不变；最终 HEAD 也重新 clone 并复跑，结果记入交付说明。
