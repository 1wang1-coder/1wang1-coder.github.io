---
title: "Misc 二维码"
date: 2026-12-05 15:52
categories: "CTF"
tags: ["新手", "Misc", "图片隐写", "binwalk", "Writeup"]
description: "二维码里藏了一个加密 zip：binwalk 先分离，fcrackzip 爆破四位数字密码，拿到 flag。"
---

## 一、判断

这是一张二维码，扫出来显示 `here is secret`，也不是 flag，于是尝试扫描有没有夹带其他文件。

## 二、binwalk 扫描 + 分离

```bash
binwalk -e QR_code.png
```

```
DECIMAL       HEXADECIMAL     DESCRIPTION
--------------------------------------------------------------------------------
0             0x0             PNG image, 280 x 280, 1-bit colormap, non-interlaced
471           0x1D7           Zip archive data, encrypted at least v2.0 to extract, compressed size: 29, uncompressed size: 15, name: 4number.txt
650           0x28A           End of Zip archive, footer length: 22
```

得到一个 zip，里面有一个名为 `4number.txt` 的文件。zip 有密码，显然密码是 4 个数字，需要我们进行爆破。

> **Q：binwalk 是什么？**
>
> A：kali 上的文件分析工具，可以扫描一个文件里面嵌了哪些其他文件。

> **Q：怎么使用？**
>
> A：`binwalk file` 只扫描不分离，`-e` 扫描并自动分离，分离结果在 `file.extracted/` 里面。

> **Q：更高级的用法？**
>
> A：`-M` 递归扫描，分离出来的文件再扫描；`-A` 扫可执行代码；`-E` 找压缩/加密区域。

> **Q：为什么不同的文件可以嵌在一起？**
>
> **A1**：图片格式自带结束标记，比如 PNG 的结束块是 `IEND`，读到这个解析器就不会再读。
>
> **A2**：zip 结构容忍前缀，因为它的中央目录在文件末尾——解析器先找 End of Central Directory（EOCD），再倒推文件开头，所以不会出错。
>
> **A3**：实测发现，直接改后缀或直接指定解析器，就能分别读写合并后的文件，原理就是上面两条。

## 三、fcrackzip 爆破密码

```bash
fcrackzip -b -c1 -l 4 -u -v 1D7.zip
```

```
found file '4number.txt', (size cp/uc     29/    15, flags 9, chk 508b)

PASSWORD FOUND!!!!: pw == 7639
```

得到密码 `7639`。

> **Q：什么是 fcrackzip？**
>
> A：Kali 自带的 ZIP 密码爆破工具，本质是字典攻击和暴力破解。要注意它不支持 AES 加密的 zip，优势是用起来简单。

> **Q：怎么使用呢？**
>
> **A1**：`-b` 暴力破解，`-D` 字典破解。
>
> **A2**：`-c` 指定字符集——`a` 小写字母、`A` 大写字母、`1` 数字、`!` 特殊符号、`h` 十六进制，可以排列组合。
>
> **A3**：`-l number` 指定长度。

## 四、flag

解压后拿到 `flag{vjpw_wnoei}`。
