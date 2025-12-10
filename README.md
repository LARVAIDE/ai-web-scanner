# AI Web Scanner

基于 Chrome Prompt API 和 SolidJS 构建的本地/离线网页优化分析助手。

## ✨ 功能特性

- 🤖 **本地 AI 分析** - 使用 Chrome 内置的 Prompt API，完全离线运行
- ⚡ **性能分析** - DOM 加载时间、页面加载时间、大文件检测
- ♿ **可访问性检查** - Alt 文本、表单标签、对比度分析
- 🔍 **SEO 优化** - Title、Meta、H1 标签、链接检查
- ✨ **最佳实践** - HTTPS、脚本优化、缓存策略
- 🔒 **安全审查** - 混合内容、不安全表单检测
- 💬 **AI 对话** - 与 AI 助手交流优化建议

## 📋 前置要求

- **Chrome 浏览器** 127+ 版本
- **Node.js** 18+ 版本
- **启用 Chrome Prompt API**

### 启用 Chrome Prompt API

1. 在 Chrome 地址栏输入：`chrome://flags/#optimization-guide-on-device-model`
2. 将该选项设置为 **Enabled**
3. 重启浏览器
4. 等待 AI 模型下载完成（首次使用需要下载，大约 1-2GB）

验证是否启用：
```javascript
// 在 Chrome 控制台运行
console.log(await window.ai?.canCreateTextSession());
// 应返回 { available: "readily" } 或 { available: "after-download" }
```

## 🔧 故障排除

### Prompt API 不可用

如果应用显示 "Prompt API 不可用"，请按以下步骤检查：

#### 1. 检查 Chrome 版本
- 打开 `chrome://version`
- 确保版本 ≥ 127

#### 2. 启用实验性功能
- 访问 `chrome://flags/#optimization-guide-on-device-model`
- 设置为 **"Enabled BypassPrefRequirement"**
- **重启浏览器**（重要！）

#### 3. 等待模型下载
- 首次使用需要下载 AI 模型（~1-2GB）
- 确保网络连接稳定
- 下载完成后刷新页面

#### 4. 使用诊断工具
打开项目中的 `prompt-api-test.html` 文件进行详细诊断。

#### 常见问题

**问题：`window.ai` 未定义**
- 解决方案：确认实验性功能已启用并重启浏览器

**问题：`available: "no"`**
- 解决方案：等待 AI 模型下载完成

**问题：`available: "after-download"`**
- 解决方案：需要下载 AI 模型，检查网络连接

**问题：创建会话失败**
- 解决方案：检查浏览器控制台错误信息

### 调试步骤

1. 打开 Chrome 开发者工具（F12）
2. 在 Console 标签页运行：
   ```javascript
   // 检查 API 存在
   console.log('window.ai:', window.ai);

   // 检查能力
   console.log('capabilities:', await window.ai?.canCreateTextSession());

   // 尝试创建会话
   try {
     const session = await window.ai.createTextSession();
     console.log('Session created:', session);
   } catch (e) {
     console.error('Session creation failed:', e);
   }
   ```

## 🚀 快速开始

### 安装依赖

```bash
npm install
```

### 启动开发服务器

```bash
npm run dev
```

应用将在 `http://localhost:3000` 启动。

### 构建生产版本

```bash
npm run build
```

### 预览生产版本

```bash
npm run preview
```

## 📖 使用指南

1. **打开你想分析的网页**
2. **在另一个标签页打开 AI Web Scanner**
3. **点击"分析当前网页"按钮**
4. **查看详细的分析结果**
5. **在聊天界面与 AI 助手讨论优化方案**

### 示例对话

- "这个页面最大的性能问题是什么？"
- "如何优化这些大图片？"
- "SEO 方面有哪些可以改进的地方？"
- "给我一个优化的优先级列表"

## 🏗️ 项目结构

```
ai-web-scanner/
├── src/
│   ├── components/        # UI 组件
│   │   ├── Chat.tsx      # 聊天界面
│   │   └── AnalysisResults.tsx  # 分析结果展示
│   ├── services/         # 核心服务
│   │   ├── promptAPI.ts  # Chrome Prompt API 封装
│   │   └── webAnalyzer.ts  # 网页分析引擎
│   ├── types/           # TypeScript 类型定义
│   ├── App.tsx          # 主应用组件
│   └── index.tsx        # 应用入口
├── index.html           # HTML 模板
├── vite.config.ts       # Vite 配置
├── tailwind.config.js   # Tailwind 配置
├── postcss.config.js    # PostCSS 配置
└── package.json         # 项目配置
```

## 🔧 技术栈

- **SolidJS** - 高性能响应式 UI 框架
- **TypeScript** - 类型安全
- **Vite** - 快速构建工具
- **Tailwind CSS** - 实用优先的 CSS 框架
- **Chrome Prompt API** - 本地 AI 推理

## 🌟 核心原理

### Chrome Prompt API

Chrome Prompt API 是 Google 推出的本地 AI 推理 API，允许网页应用在浏览器内直接运行 AI 模型，无需发送数据到服务器。

```typescript
// 创建 AI 会话
const session = await window.ai.createTextSession({
  temperature: 0.7,
  topK: 40
});

// 发送提示
const response = await session.prompt("你的问题");
```

### 网页分析

应用使用浏览器原生 API 分析页面：

- **Performance API** - 获取性能指标
- **DOM API** - 检查可访问性和 SEO
- **Resource Timing** - 分析资源加载

```typescript
// 性能分析示例
const perfData = performance.getEntriesByType('navigation')[0];
const resources = performance.getEntriesByType('resource');
```

## 📊 分析指标

### 性能
- DOM 加载时间
- 页面总加载时间
- 资源数量和大小
- 大文件检测（>100KB）

### 可访问性
- 图片 Alt 文本
- 表单 Label 关联
- 颜色对比度（计划中）

### SEO
- Title 标签
- Meta Description
- H1 标签数量
- 无效链接

### 安全
- HTTPS 使用
- 混合内容
- 不安全表单

## 🔮 未来计划

- [ ] 支持导出分析报告（PDF/JSON）
- [ ] 添加历史分析对比
- [ ] 集成 Lighthouse 评分
- [ ] 支持自定义分析规则
- [ ] 添加颜色对比度检测
- [ ] 支持 Streaming 响应显示
- [ ] 多语言支持

## 🤝 贡献

欢迎提交 Issue 和 Pull Request！

## 📄 许可证

MIT License

## ⚠️ 注意事项

1. **隐私保护**：所有数据在本地处理，不会发送到任何服务器
2. **模型下载**：首次使用需要下载 AI 模型（约 1-2GB）
3. **浏览器限制**：仅支持 Chrome 127+ 且启用了 Prompt API
4. **性能影响**：AI 推理会占用一定 CPU 资源

## 📚 相关资源

- [Chrome Prompt API 文档](https://github.com/explainers-by-googlers/prompt-api)
- [SolidJS 文档](https://www.solidjs.com/)
- [Web Performance API](https://developer.mozilla.org/en-US/docs/Web/API/Performance)

---

