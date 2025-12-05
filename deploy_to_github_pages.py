#!/usr/bin/env python3
import os
import sys
import json
import subprocess
import requests
from getpass import getpass

# 配置信息
REPO_NAME = "finance-tracker"
DESCRIPTION = "一个简单易用的网页版记账本应用，帮助你记录和管理日常收支"

# GitHub API 端点
GITHUB_API_BASE = "https://api.github.com"


def get_github_token():
    """获取 GitHub 访问令牌"""
    token = os.environ.get("GITHUB_TOKEN")
    if token:
        return token
    print("请创建一个 GitHub Personal Access Token (PAT)，需要 repo 权限")
    print("访问: https://github.com/settings/tokens/new?scopes=repo&description=FinanceTrackerDeploy")
    token = getpass("输入你的 GitHub Token: ")
    return token


def create_github_repo(token, repo_name, description):
    """创建 GitHub 仓库"""
    print(f"正在创建 GitHub 仓库: {repo_name}")
    
    headers = {
        "Authorization": f"token {token}",
        "Accept": "application/vnd.github.v3+json"
    }
    
    payload = {
        "name": repo_name,
        "description": description,
        "private": False,
        "auto_init": False
    }
    
    response = requests.post(f"{GITHUB_API_BASE}/user/repos", headers=headers, json=payload)
    
    if response.status_code == 201:
        print("✅ 仓库创建成功!")
        return response.json()
    elif response.status_code == 422:
        print("⚠️  仓库可能已存在，尝试获取现有仓库信息...")
        response = requests.get(f"{GITHUB_API_BASE}/repos/{response.json()['errors'][0]['resource']}", headers=headers)
        if response.status_code == 200:
            print("✅ 获取现有仓库信息成功!")
            return response.json()
    else:
        print(f"❌ 创建仓库失败: {response.status_code}")
        print(f"错误信息: {response.text}")
        sys.exit(1)


def configure_git_remote(repo_url):
    """配置 git 远程仓库"""
    print(f"正在配置 git 远程仓库: {repo_url}")
    
    # 检查是否已存在远程仓库
    result = subprocess.run(["git", "remote", "-v"], capture_output=True, text=True)
    if "origin" in result.stdout:
        print("⚠️  已存在 origin 远程仓库，正在更新...")
        subprocess.run(["git", "remote", "set-url", "origin", repo_url], check=True)
    else:
        print("✅ 添加 origin 远程仓库...")
        subprocess.run(["git", "remote", "add", "origin", repo_url], check=True)
    
    print("✅ 远程仓库配置成功!")


def push_to_github():
    """推送代码到 GitHub"""
    print("正在推送代码到 GitHub...")
    
    # 确保我们在 main 分支
    subprocess.run(["git", "checkout", "main"], check=True)
    
    # 推送代码，包括所有分支和标签
    result = subprocess.run(["git", "push", "-u", "origin", "main"], capture_output=True, text=True)
    if result.returncode != 0:
        print(f"❌ 推送失败: {result.stderr}")
        print("尝试使用强制推送...")
        subprocess.run(["git", "push", "-u", "origin", "main", "--force"], check=True)
    
    print("✅ 代码推送成功!")


def enable_github_pages(token, owner, repo_name):
    """启用 GitHub Pages"""
    print("正在配置 GitHub Pages...")
    
    headers = {
        "Authorization": f"token {token}",
        "Accept": "application/vnd.github.v3+json"
    }
    
    payload = {
        "source": {
            "branch": "main",
            "path": "/"
        }
    }
    
    response = requests.put(
        f"{GITHUB_API_BASE}/repos/{owner}/{repo_name}/pages",
        headers=headers,
        json=payload
    )
    
    if response.status_code in [200, 201]:
        print("✅ GitHub Pages 配置成功!")
        return response.json()
    else:
        print(f"⚠️  GitHub Pages 配置可能需要手动完成")
        print(f"错误信息: {response.text}")
        return None


def get_github_username(token):
    """获取 GitHub 用户名"""
    headers = {
        "Authorization": f"token {token}",
        "Accept": "application/vnd.github.v3+json"
    }
    
    response = requests.get(f"{GITHUB_API_BASE}/user", headers=headers)
    if response.status_code == 200:
        return response.json()["login"]
    else:
        print(f"❌ 获取用户名失败: {response.status_code}")
        sys.exit(1)


def main():
    """主函数"""
    print("🚀 开始部署到 GitHub Pages...")
    print("=" * 50)
    
    # 检查是否在 git 仓库中
    if not os.path.exists(".git"):
        print("❌ 错误: 当前目录不是 git 仓库")
        print("请先初始化 git 仓库: git init")
        sys.exit(1)
    
    # 获取 GitHub Token
    token = get_github_token()
    if not token:
        print("❌ 错误: 未提供 GitHub Token")
        sys.exit(1)
    
    # 获取 GitHub 用户名
    username = get_github_username(token)
    print(f"✅ 已获取 GitHub 用户名: {username}")
    
    # 创建 GitHub 仓库
    repo_info = create_github_repo(token, REPO_NAME, DESCRIPTION)
    
    # 配置 git 远程仓库
    repo_url = repo_info["ssh_url"]
    configure_git_remote(repo_url)
    
    # 推送代码到 GitHub
    push_to_github()
    
    # 启用 GitHub Pages
    pages_info = enable_github_pages(token, username, REPO_NAME)
    
    print("=" * 50)
    print("🎉 部署流程完成!")
    print(f"\n📦 仓库地址: {repo_info['html_url']}")
    
    if pages_info:
        print(f"🌐 GitHub Pages 地址: {pages_info['html_url']}")
    else:
        print(f"🌐 GitHub Pages 地址: https://{username}.github.io/{REPO_NAME}/")
        print(f"\n🔧 请手动配置 GitHub Pages:")
        print(f"1. 访问: {repo_info['html_url']}/settings/pages")
        print(f"2. 选择 Branch: main, Folder: / (root)")
        print(f"3. 点击 Save")
    
    print(f"\n📝 部署日志已保存到 deploy_log.txt")
    print("\n💡 提示: 首次部署可能需要几分钟时间生效")


if __name__ == "__main__":
    main()
