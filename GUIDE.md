# AI Web Scanner 使用指南

## 📸 快速演示

### 1️⃣ 启用 Chrome Prompt API

在开始之前，确保已启用 Chrome 的本地 AI 功能：

**步骤：**
1. 在 Chrome 地址栏输入：`chrome://flags/#optimization-guide-on-device-model`
2. 找到 "Optimization Guide On Device Model" 选项
3. 从下拉菜单选择 **Enabled**
4. 点击底部的 **Relaunch** 按钮重启浏览器

**验证安装：**
打开 Chrome 开发者工具（F12），在 Console 运行：
```javascript
await window.ai?.canCreateTextSession()
```

期望输出：
- `{ available: "readily" }` - ✅ 已就绪
- `{ available: "after-download" }` - ⏳ 正在下载模型（等待几分钟）
- `undefined` - ❌ API 未启用或浏览器版本过低

### 2️⃣ 启动应用

**方式一：使用启动脚本（推荐）**
```bash
./start.sh
```

**方式二：手动启动**
```bash
# 首次运行：安装依赖
npm install

# 启动开发服务器
npm run dev
```

应用将在 `http://localhost:3000` 启动。

### 3️⃣ 分析网页

1. 打开你想分析的网页（例如：https://example.com）
2. 在新标签页打开 `http://localhost:3000`
3. 点击顶部的 **"🚀 分析当前网页"** 按钮
4. 等待分析完成（通常 1-2 秒）
5. 查看详细的分析结果

## 🎯 主要功能

### 📊 分析结果页

显示 5 大类优化指标：

#### ⚡ 性能指标
- **DOM 加载时间**：页面 DOM 树构建完成所需时间
- **页面加载时间**：完整页面加载完成时间
- **资源总数**：所有加载的资源数量
- **大文件检测**：超过 100KB 的资源列表

**示例建议：**
- "发现 3 个大文件（>100KB），建议压缩或懒加载"
- "页面包含 45 张图片，建议使用图片懒加载"

#### ♿ 可访问性
- **缺少 Alt 的图片**：影响屏幕阅读器用户
- **缺少 Label 的表单**：表单可访问性问题
- **详细问题列表**：每个问题的具体位置和修复建议

#### 🔍 SEO
- **Title 标签**：页面标题是否存在且有意义
- **Meta Description**：搜索引擎描述是否完整
- **H1 标签**：是否有且仅有一个 H1 标题
- **无效链接**：空链接或 # 链接数量

#### ✨ 最佳实践
- **HTTPS**：是否使用安全连接
- **阻塞脚本**：检测会延迟渲染的脚本
- **内联样式**：过多内联样式的警告

#### 🔒 安全性
- **混合内容**：HTTPS 页面加载 HTTP 资源
- **不安全表单**：表单提交到 HTTP 地址

### 💬 AI 对话页

与本地 AI 助手交流：

**示例对话：**

**用户：** "这个页面的主要性能问题是什么？"

**AI：** "根据分析，主要性能问题有：
1. DOM 加载时间较长（3200ms），可能由于 JavaScript 阻塞
2. 检测到 5 个大文件，总计约 2.3MB
3. 45 张未优化的图片

优先建议：
- 对图片启用懒加载和 WebP 格式
- 将阻塞脚本添加 async 或 defer 属性
- 启用 gzip/brotli 压缩"

**用户：** "如何实现图片懒加载？"

**AI：** "有两种方式实现图片懒加载：

1. **原生 HTML（推荐）**
```html
<img src="image.jpg" loading="lazy" alt="描述">
```

2. **Intersection Observer API**
```javascript
const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const img = entry.target;
      img.src = img.dataset.src;
      observer.unobserve(img);
    }
  });
});

document.querySelectorAll('img[data-src]').forEach(img => {
  observer.observe(img);
});
```

建议优先使用原生 loading='lazy'，兼容性好且简单。"

## 🎨 界面功能

### 顶部工具栏
- **🚀 分析当前网页**：开始新的分析
- **✨ 新建分析**：清空当前结果，重新开始
- **API 状态提示**：显示 Prompt API 是否可用

### 标签页切换
- **📊 分析结果**：查看详细的优化报告
- **💬 AI 对话**：与 AI 助手交流（显示消息数量）

### 快捷键
- `Ctrl/Cmd + Enter`：发送聊天消息（在输入框中）

## 💡 使用技巧

### 1. 分析特定页面
要分析特定网页而不是当前标签页，可以在控制台运行：
```javascript
// 在目标页面的控制台运行
const analysis = await WebPageAnalyzer.analyze();
console.log(WebPageAnalyzer.generateSummary(analysis));
```

### 2. 导出分析结果
在浏览器控制台：
```javascript
// 复制 JSON 格式的分析结果
copy(JSON.stringify(analysis, null, 2));
```

### 3. 自定义 AI 温度参数
在聊天前调整 AI 创造性（开发者选项）：
```javascript
// 在控制台
await promptAPI.initSession({ 
  temperature: 0.9,  // 0-1，越高越有创意
  topK: 40          // 词汇选择范围
});
```

### 4. 持续监控
设置定时分析（在控制台）：
```javascript
setInterval(async () => {
  const result = await WebPageAnalyzer.analyze();
  console.log('性能:', result.performance.loadTime);
}, 30000); // 每 30 秒
```

## ❓ 常见问题

### Q: AI 响应很慢或卡住？
**A:** 
- 首次使用需要下载模型（1-2GB），请耐心等待
- 检查 `chrome://components/` 中 "Optimization Guide On Device Model" 是否已下载
- 关闭其他占用 CPU 的程序

### Q: 提示 "Prompt API 未启用"？
**A:**
1. 确认 Chrome 版本 >= 127
2. 访问 `chrome://flags/#optimization-guide-on-device-model` 并启用
3. 重启浏览器
4. 等待模型下载完成

### Q: 分析结果不准确？
**A:**
- 某些动态加载的内容可能未被检测
- 建议在页面完全加载后再分析
- 刷新页面后重新分析

### Q: 可以分析生产环境的网站吗？
**A:**
可以！应用完全在本地运行，不会发送任何数据。但请注意：
- 需要在同一浏览器实例中打开目标网站和分析工具
- 某些网站的安全策略可能限制访问

### Q: 如何在团队中使用？
**A:**
1. 构建生产版本：`npm run build`
2. 部署 `dist/` 目录到内部服务器
3. 团队成员访问并启用 Prompt API
4. 每个人的分析都在本地完成，保证隐私

## 🔧 高级配置

### 自定义分析阈值
编辑 `src/services/webAnalyzer.ts`：

```typescript
// 修改大文件阈值
const largeResources = resources
  .filter((r) => r.transferSize > 50000) // 改为 50KB
  
// 修改图片数量警告阈值
if (images.length > 10) {  // 改为 10 张
  suggestions.push(`页面包含 ${images.length} 张图片`);
}
```

### 添加自定义检查规则
在 `webAnalyzer.ts` 中添加新的检查方法：

```typescript
private static checkCustomRule(): string[] {
  const issues: string[] = [];
  
  // 检查是否使用了 jQuery
  if (window.jQuery) {
    issues.push('检测到 jQuery，考虑使用原生 JavaScript 减小体积');
  }
  
  return issues;
}
```

## 📈 性能基准

在中等配置的机器上（Intel i5, 8GB RAM）：
- **分析速度**：0.5-2 秒
- **AI 响应**：2-5 秒（首次稍慢）
- **内存占用**：约 150-300MB

## 🌐 浏览器兼容性

| 浏览器 | 支持版本 | 备注 |
|--------|---------|------|
| Chrome | 127+ | ✅ 完全支持（需启用 Prompt API） |
| Edge | - | ❌ 暂不支持 |
| Firefox | - | ❌ 无 Prompt API |
| Safari | - | ❌ 无 Prompt API |

## 🔐 隐私与安全

- ✅ **完全本地运行**：所有分析和 AI 推理在浏览器内完成
- ✅ **无数据上传**：不会发送任何信息到外部服务器
- ✅ **开源透明**：代码完全开源，可审计
- ✅ **无需登录**：无需创建账户或提供个人信息

## 📞 获取帮助

遇到问题？
1. 查看浏览器控制台的错误信息
2. 检查 Chrome 版本和 Prompt API 状态
3. 提交 Issue 到 GitHub（如果项目已开源）
---