---
title: "Misc 金三胖"
date: 2026-12-05 14:33
categories: "CTF"
tags: ["新手", "Misc", "GIF", "图片隐写", "Writeup"]
description: "一张会夹带 flag 的 gif：用 convert 拆帧，三张图拼出 flag{he11ohongke}。"
---

## 一、判断

观察题目是一张 gif 动图，动图中间有几帧包含 flag，于是决定做拆帧处理。

## 二、操作

```bash
convert -coalesce aaa.gif +adjoin frame_%03d.png
```

得到三张含 flag 的图片。

> **Q：convert 是什么？**
>
> convert 是 ImageMagick 的主命令，负责「读入图片 → 做处理 → 写出新图片」，给 gif 拆帧只是其中一个用法。

> **Q：这道题目中的使用？**
>
> **A1**：`-coalesce` 还原每帧画面，确保每张处理后的图像完整。gif 用的是增量帧，不加只会显示变化的部分；其他图片格式也能用，只是有时候没必要。
>
> **A2**：`+adjoin` —— 我的 kali 默认是 `-adjoin`，即把图像列表里的所有帧写进一个文件（多帧格式）或只输出一张（单帧格式），而 `+adjoin` 是每帧单独写一个文件。
>
> **A3**：`frame_%03d` 是模板序号，按顺序命名为 frame_001 这种形式，`+adjoin` 必须用它。

> **Q：ImageMagick 还有什么用处？**
>
> 格式转换、裁剪旋转、拼接扩展、像素级处理、水印、信息查看等。

## 三、flag

拼在一起得到 `flag{he11ohongke}`。
