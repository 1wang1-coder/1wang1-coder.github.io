---
title: "Misc N种方法解决"
date: 2026-12-05 19:57
categories: "CTF"
tags: ["新手", "Misc", "Base64", "CyberChef", "Writeup"]
description: "一个伪装成 exe 的文本文件：strings 拿到 base64 图片串，CyberChef 还原成二维码，扫码得 flag。"
---

## 一、观察

拿到的文件叫 `KEY.exe`，但实际运行不起来，所以应该是掩盖了真实的文件类型。

## 二、用 file 找到真实格式

```bash
file KEY.exe
```

```
KEY.exe: ASCII text, with very long lines (3870), with no line terminators
```

是 ASCII 文本。再用 strings 看看里面到底写了什么：

```bash
strings KEY.exe
```

得到 `data:image/png;base64,` 开头的一大段 Base64。

## 三、用 CyberChef 解 Base64

打开 CyberChef，选中 **From Base64**，把 strings 的结果粘贴进 Input，再把 Output 以 png 保存下来——是一张二维码。

CyberChef 是个非常好用的解码、加解密工具，这类杂项题基本都能拿它处理。

## 四、flag

扫码得到：

```
flag{dca57f966e4e4e31fd5b15417da63269}
```
