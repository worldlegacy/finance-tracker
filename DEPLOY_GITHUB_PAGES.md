# GitHub Pages 部署指南

## 1. 前提条件

- 已在 GitHub 上创建了一个仓库
- 本地已安装 Git

## 2. 部署步骤

### 2.1 手动创建 GitHub 仓库

1. 登录 GitHub
2. 点击右上角的 `+` 号，选择 `New repository`
3. 仓库名称建议使用 `finance-tracker`
4. 设置为 **Public** 或 **Private**
5. 点击 `Create repository`

### 2.2 配置远程仓库并推送代码

在本地项目目录中执行以下命令：

```bash
# 添加远程仓库（请替换 YOUR_USERNAME 为你的 GitHub 用户名）
git remote add origin https://github.com/YOUR_USERNAME/finance-tracker.git

# 推送代码到 GitHub
git push -u origin main
```

### 2.3 启用 GitHub Pages

1. 进入 GitHub 仓库页面
2. 点击 `Settings` 选项卡
3. 在左侧菜单中选择 `Pages`
4. 在 `Source` 部分，选择以下选项：
   - **Branch**: `main`
   - **Folder**: `/ (root)`
5. 点击 `Save`
6. 等待几分钟，GitHub Pages 将自动部署你的应用

### 2.4 访问你的应用

部署完成后，你可以通过以下地址访问你的记账本应用：

```
https://YOUR_USERNAME.github.io/finance-tracker
```

## 3. 应用特点

- ✅ 纯静态网页应用，无需后端服务器
- ✅ 数据存储在浏览器本地（localStorage）
- ✅ 支持离线使用（PWA 特性）
- ✅ 响应式设计，适配各种设备

## 4. 功能模块

1. **收支明细** - 记录和管理日常收支
2. **月度汇总** - 按分类统计月度收支
3. **年度趋势** - 展示年度收支变化趋势
4. **预算管理** - 设定和跟踪各类支出预算

## 5. 技术栈

- HTML5
- CSS3
- JavaScript (ES6+)
- PWA (Progressive Web App)

## 6. 更新应用

当你修改了本地代码后，可以通过以下命令更新 GitHub Pages：

```bash
# 添加所有修改
git add .

# 提交修改
git commit -m "更新内容描述"

# 推送更新到 GitHub
git push
```

GitHub Pages 将自动重新部署你的应用，通常需要几分钟时间生效。
