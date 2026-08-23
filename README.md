# luci-app-openlist for OpenWrt 25+

本源码剥离自 OpenWrt 25 / master 官方仓库（`openwrt/luci` -> `applications/luci-app-openlist`），专为 OpenList 提供 **LuCI Web 管理界面**（基于现代 JavaScript / LuCI2 架构）。

## 目录结构

```
.
├── Makefile              # 自动兼容官方源树内及外部 package 独立编译
├── htdocs/               # 静态资源与页面逻辑 (config.js, log.js)
├── po/                   # 包含 30+ 种语言本地化翻译（含 zh_Hans 简体中文、zh_Hant 繁体中文）
├── root/                 # 菜单注册与 rpcd ACL 权限配置
├── LICENSE
└── README.md
```

## 编译与使用方法

### 1. 放入 OpenWrt 编译树

在 OpenWrt 源码根目录下执行：

```bash
# 克隆或复制到 package 目录下
git clone https://github.com/your-repo/luci-app-openlist.git package/luci-app-openlist
```

### 2. 配置与编译

1. 确保已更新 feeds（后端依赖 `openlist` 位于官方 `packages` 源中）：
```bash
./scripts/feeds update -a
./scripts/feeds install -a
```

2. 运行配置菜单：
```bash
make menuconfig
```
在菜单中勾选：
- **LuCI -> 3. Applications -> <*> luci-app-openlist**

3. 开始编译：
```bash
make package/luci-app-openlist/compile V=s
```
