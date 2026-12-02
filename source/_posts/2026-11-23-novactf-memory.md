---
title: NovaCTF_Memory 题解
date: 2026-11-23 21:18:00
categories: CTF
tags: [NovaCTF, 图片隐写, PNG, Writeup]
description: 一道 PNG 图片题：假文件头、被截断的高度，以及藏在蓝色通道里的 flag。
---

## 原题

> The beginning is broken, the horizon restrained,
> Restore what was lost so the truth is regained.
> In the deepest blue of the resurrected sky,
> At the cross of prime starlights, a farewell does lie.
> Turn the secret key that the frame's excess reveals,
> To break the last lock that this memory conceals.

附件：`Memory.jpg`

## 一、The beginning is broken

```bash
file Memory.jpg
```

```
Memory.jpg: JPEG image data
```

> **Q：什么是 file 命令？**
>
> 对于 CTF，其核心价值是不依赖文件扩展名，而是通过分析文件的实际内容，即魔数（Magic word）来判断其真实类型。

通过对图像直接执行 file，我判断它进行了伪造。

> **Q：为什么？**
>
> 正常 file 一个 jpg 应当这样回显：文件名：JPEG image data，JFIF/EXIF standard... 以及尺寸等信息（不必要），而上文回显甚至没有 JFIF。

接下来直接看头：

```bash
hexdump -C -n 64 Memory.jpg
```

```
00000000  ff d8 ff e0 00 10 4a 46  00 00 00 0d 49 48 44 52  |......JF....IHDR|
00000010  00 00 04 02 00 00 04 6a  08 02 00 00 00 52 fd 67  |.......j.....R.g|
00000020  5d 00 00 01 5f 69 43 43  50 49 43 43 20 50 72 6f  |]..._iCCPICC Pro|
00000030  66 69 6c 65 00 00 78 9c  63 60 60 92 c8 aa c8 51  |file..x.c``....Q|
00000040
```

可以直观地看出，8~16 字节是 `IHDR`，这是标准的 PNG 开头，说明前 8 个字节极有可能是贴上去的假头。

> `hexdump` 是 kali 自带的十六进制查看/转存工具：
>
> - `-C`：可视化，即添加 `|xxx|` 中的内容
> - `-n num`：只看指定长度的字节

对应了题面的第一句 *the beginning is broken*，为后续解题提供了线索。

## 二、The horizon restrained

从题面推测，这里的高度很可能被截断，也就是头中的高度和实际高度不一致，所以解码依旧失败。这边使用 Python 尝试读取真实高度：

```python
import zlib, struct                      # zlib 解压；struct 读大端整数
b = open('Memory.jpg', 'rb').read()      # 整个文件读进内存

z = b''
for p in range(8, len(b)):               # p 是「块长度」字段的起始偏移
    if b[p + 4:p + 8] == b'IDAT':        # 块类型在长度的后 4 字节
        n = struct.unpack('>I', b[p:p + 4])[0]   # 这 4 字节是块长度，大端
        z += b[p + 8:p + 8 + n]          # 数据从 p+8 开始，一共 n 字节

raw = zlib.decompress(z)                 # 解压成扫描线数据
print(len(raw), len(raw) // 3079)        # 3079 = 1 + 3 * 1026
```

> png 的文件格式是 `[4字节 长度][4字节 类型][长度个字节 数据][4字节 校验]`，类型为 IDAT 代表这是像素块。
>
> png 数据默认用 zlib 压缩，所以用 `zlib.decompress` 解压。

返回 `3941120 1280`，即总高度应为 **1280**，而非头中的 1130。

## 三、Restore what was lost so the truth is regained

使用 dd 修复：

```bash
cp Memory.jpg m.png
printf '\x89PNG\r\n\x1a\n' | dd of=m.png bs=1 conv=notrunc
printf '\x00\x00\x05\x00' | dd of=m.png bs=1 seek=20 conv=notrunc
hexdump -C -n 32 m.png
```

```
00000000  89 50 4e 47 0d 0a 1a 0a  00 00 00 0d 49 48 44 52  |.PNG........IHDR|
00000010  00 00 04 02 00 00 05 00  08 02 00 00 00 52 fd 67  |.............R.g|
```

> `\x89PNG\r\n\x1a\n` 是标准 png 签名，起源比较早了，不用深究。
>
> `conv=notrunc` 一定要加，不然文件会直接被 dd 截断再修改位置。

![修复后的图片](/images/novaCTF-memory/Memory_fixed.png)

很有氛围感的图片。

## 四、解谜

| 诗句 | 操作 |
| --- | --- |
| In the deepest blue of the resurrected sky | 蓝色通道最低位，`B & 1` |
| At the cross of prime starlights | 行号、列号都是素数的像素 |
| the frame's excess | 只取被假高度藏起来的行，`y >= 1130` |
| Turn the secret key | 每字节 XOR 2 |

```python
from PIL import Image

# 修好后的图是 1026x1280；1130 是头里那个假高度，数据从这里往后藏
W, H, SEAM = 1026, 1280, 1130


def is_prime(n):
    """判断 n 是不是质数"""
    if n < 2:
        return False
    for d in range(2, int(n ** 0.5) + 1):
        if n % d == 0:
            return False
    return True


# 1. 打开图，拿到像素
img = Image.open('m.png').convert('RGB')
pix = img.load()

# 2. 挑出行号和列号都是素数的位置
cols = [x for x in range(W) if is_prime(x)]
rows = [y for y in range(H) if is_prime(y) and y >= SEAM]

# 3. 一行一行、从左到右，取每个像素蓝色通道的最低位
bits = []
for y in rows:
    for x in cols:
        r, g, b = pix[x, y]
        bits.append(b & 1)

print(f'取了 {len(bits)} 个 bit')

# 4. 每 8 个 bit 拼成一个字节
cipher = bytearray()
for i in range(0, len(bits) - 7, 8):
    value = 0
    for bit in bits[i:i + 8]:
        value = (value << 1) | bit
    cipher.append(value)

# 5. 每个字节异或 2，题面说的「转钥匙」
plain = bytearray()
for c in cipher:
    plain.append(c ^ 2)

# 6. 从明文里截出 flag
text = plain.decode('latin-1')
start = text.find('NVR{')
end = text.find('}', start)
print(text[start:end + 1])
```

## flag

```
NVR{G00Dby3_My_L0v3}
```

goodbye my love
