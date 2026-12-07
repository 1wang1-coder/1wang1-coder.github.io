---
title: "IDA 破解 010 Editor"
date: 2026-12-07 10:04
categories: "逆向"
tags: ["IDA", "逆向", "破解", "010 Editor"]
description: "用 IDA 找出 010 Editor 的授权校验逻辑，改掉返回值、patch 掉跳转，让它一直可用。"
---

## 一、软件准备

### 1、下载并安装 010 Editor

下载地址：<https://www.sweetscape.com/010editor/>

### 2、直接打开 010 Editor

![](/images/ida-crack-010editor/Snipaste_2026-12-07_10-21-09.png)

发现 license 只有 30 天，我们希望它可以一直使用。

## 二、破解步骤

### 1、用 IDA 打开 010 Editor

直接打开即可。

### 2、寻找漏洞

随便输入 name 和 license，会回显下面的文字：

![](/images/ida-crack-010editor/Snipaste_2026-12-07_18-44-23.png)

猜测登录失败的逻辑里有 `invalid` 这个词，而验证成功的逻辑就在附近。

### 3、查找 invalid

![](/images/ida-crack-010editor/Snipaste_2026-12-07_19-00-21.png)

### 4、查看对应函数的反汇编

选中这一行，按 `x`，显示所有引用位置：

![](/images/ida-crack-010editor/Snipaste_2026-12-07_19-02-12.png)

在左侧 Function 窗口中找到对应函数名，双击进入，按 `F5` 反汇编，并在反汇编代码里找 `invalid`：

![](/images/ida-crack-010editor/Snipaste_2026-12-07_19-10-26.png)

往上翻，找到成功的代码块：

![](/images/ida-crack-010editor/Snipaste_2026-12-07_19-12-15.png)

我们只需要把 `v21` 的值改成 219，而 `v21` 的值来自一个函数：

![](/images/ida-crack-010editor/Snipaste_2026-12-07_19-14-37.png)

双击进入函数：

![](/images/ida-crack-010editor/Snipaste_2026-12-07_19-15-36.png)

继续进入函数：

![](/images/ida-crack-010editor/Snipaste_2026-12-07_19-16-12.png)

可以找到这段代码：

```c
if ( *(_DWORD *)(a1 + 124) )
    return 275LL;
```

本来是防御式的提前返回，我们可以让它的 `if` 恒为真，并把返回值改成 219。

### 5、修改

先在 `Options -> General -> Disassembly` 里把 **Number of opcode bytes** 改成 8，这样在 View-A 窗口能同时看到十六进制和汇编代码。

再 `Jump -> Jump to function`，然后 `Ctrl + F` 输入函数名，双击进入：

![](/images/ida-crack-010editor/Snipaste_2026-12-07_19-36-58.png)

这里需要修改两个地方：

```
把 jz 跳转去掉，直接改成 nop，nop 的十六进制为 90
把 0x0113 修改成 219，219 的十六进制为 0x00DB
```

![](/images/ida-crack-010editor/Snipaste_2026-12-07_19-40-52.png)

这是修改后的样子。

### 6、保存文件

`Edit -> Patch program -> Apply patches to input file`，保险起见在弹出的窗口里勾上 **Create backup**。
