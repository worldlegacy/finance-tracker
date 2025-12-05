#!/bin/bash

# 部署指南和脚本
echo "🚀 记账本应用部署到 GitHub Pages 指南"
echo "="
echo ""

# 检查是否已安装 git
echo "📋 检查依赖..."
if ! command -v git &> /dev/null; then
    echo "❌ 错误: git 未安装"
    exit 1
fi

echo "✅ git 已安装"
echo ""

# 步骤 1: 创建 GitHub 仓库
echo "1. 创建 GitHub 仓库"
echo "   - 登录 GitHub: https://github.com"
echo "   - 点击右上角 '+' 号，选择 'New repository'"
echo "   - 仓库名称: finance-tracker"
echo "   - 设置为 Public 或 Private"
echo "   - 点击 'Create repository'"
echo ""
echo "📋 请按 Enter 键继续，或按 Ctrl+C 退出..."
read -r

# 步骤 2: 配置远程仓库
echo "2. 配置远程仓库"
echo "   请输入你的 GitHub 用户名:"
read -r username

# 更新 package.json 中的 homepage
npm pkg set homepage="https://${username}.github.io/finance-tracker"
echo "✅ 已更新 package.json 中的 homepage 字段"
echo ""

# 步骤 3: 添加远程仓库
echo "3. 添加远程仓库"
remote_url="https://github.com/${username}/finance-tracker.git"
git remote add origin "${remote_url}"
echo "✅ 已添加远程仓库: ${remote_url}"
echo ""

# 步骤 4: 推送代码
echo "4. 推送代码到 GitHub"
echo "   正在推送 main 分支..."
git push -u origin main
echo ""

# 步骤 5: 部署到 GitHub Pages
echo "5. 部署到 GitHub Pages"
echo "   正在运行部署脚本..."
npm run deploy

if [ $? -eq 0 ]; then
    echo ""
    echo "🎉 部署成功!"
    echo "🌐 你的应用地址: https://${username}.github.io/finance-tracker/"
    echo ""
    echo "📝 注意事项:"
    echo "   - 首次部署可能需要几分钟生效"
    echo "   - 访问地址: https://${username}.github.io/finance-tracker/"
    echo "   - 后续更新可直接运行: npm run deploy"
else
    echo ""
    echo "❌ 部署失败，请检查错误信息"
    exit 1
fi
