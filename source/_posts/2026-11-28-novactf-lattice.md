---
title: "NovaCTF_Lattice 题解"
date: 2026-11-28 13:19
categories: "CTF"
tags: ["NovaCTF", "Crypto", "格密码", "Writeup"]
description: "题目名 NVR THE LATTICE SECRET，分类 Crypto，难度 Medium-Hard，作者给的提示技术是 LLL / Subset Sum。"
---
## 原题

题目名 `NVR - THE LATTICE SECRET`，分类 Crypto，难度 Medium-Hard，作者给的提示技术是 `LLL / Subset Sum`。

附件：`secret.zip`，解压后里面是这样两个文件：

```
secret/
├── chall.py
└── challenge.json
```

`chall.py` 就是出题人生成题目的脚本，全文如下：

```python
#!/usr/bin/env python3
# ============================================================
# NVR - THE LATTICE SECRET
# Difficulty: Medium-Hard
# ============================================================

import json

N = 40

PUBLIC_WEIGHTS = [
    1050693059118622369628428548036,
    858664108223107327330376507302,
    902692239291524974206533785113,
    1130430837054278925820300120818,
    1201234979422927680187740427455,
    864958629929019186783278964118,
    716287702877170954071279135004,
    1239870646480189601539003958075,
    1007271699622928007560152015351,
    1192749174829612882900354711445,
    1150133976857869973233466662174,
    1239606923617993304905580796244,
    1009994448249961671570451110512,
    636555147728373552432097845481,
    933764862496666825503034116686,
    1122581985110805476564965122447,
    1174648424680285937169055741664,
    1165846504704731237456675864970,
    828553333409560328753487668061,
    973161137046899753148261831827,
    754792279482474477616237878155,
    862421286253766760971690821800,
    860669482964349981743738429839,
    1194732659448610396594032617048,
    719623678453690976700617517611,
    1083106486224079108735415127448,
    1033191451245681918421174909884,
    1051952859151487187105544094483,
    891589953851853864990578545170,
    1078139679689200323346318865328,
    1249738051132191910217270044937,
    695634333000958907033482273863,
    934413977908650502311984873847,
    905291751605093457790197031657,
    733404098383639076508690929677,
    1112388773065872620383727688544,
    999296534068428656979087756838,
    798351241989764592607127373602,
    692151087597220506720004084763,
    758373606058645643516567031073
]

TARGET = 16657604446079629519682967403218

ENCRYPTED_FLAG = (
    "840855bdee7cfc34f8745cec9ab417972f28dac36c0c59947ab7bff5ae8525"
)

challenge = {
    "name": "NVR - THE LATTICE SECRET",
    "category": "Crypto",
    "technique": "LLL / Subset Sum",
    "n": N,
    "weights": PUBLIC_WEIGHTS,
    "target": TARGET,
    "encrypted_flag": ENCRYPTED_FLAG
}

with open("challenge.json", "w") as f:
    json.dump(challenge, f, indent=4)
```

一句话概括题目：**给你 40 个数和一个目标和，让你挑出其中若干个，使它们的和正好等于目标；挑法（40 个 0/1）就是解密的钥匙，用它去解 `encrypted_flag`。**

## 一、先看看附件给了什么

```bash
$ unzip -l secret.zip
```

```
Archive:  secret.zip
  Length      Date    Time    Name
---------  ---------- -----   ----
        0  2026-11-27 23:51   secret/
     2206  2026-11-27 23:49   secret/chall.py
     1942  2026-11-27 23:50   secret/challenge.json
---------                     -------
     4148                     3 files
```

```bash
$ unzip secret.zip
$ ls secret
```

```
chall.py  challenge.json
```

`chall.py` 上面已经贴全了，看一眼就知道这题在干什么：40 个百来位的大数，一个目标和，外加一段 62 个字符的十六进制密文。

顺手看一眼 json 的结尾：

```bash
$ tail -n 3 secret/challenge.json
```

```
    "target": 16657604446079629519682967403218,
    "encrypted_flag": "840855bdee7cfc34f8745cec9ab417972f28dac36c0c59947ab7bff5ae8525"
```

## 二、challenge.json 是坏的

想直接读 json，结果报错了：

```bash
$ python3 -c "import json; json.load(open('secret/challenge.json'))"
```

```
Traceback (most recent call last):
  File "<string>", line 1, in <module>
  ...
json.decoder.JSONDecodeError: Expecting ',' delimiter: line 49 column 87 (char 1894)
```

对照上面 `tail` 的输出就明白了：**文件最后少了一个 `}`**，作者写文件的时候被截断了（1942 字节处断掉，正好差收尾的括号）。

```
Q：少个括号影响解题吗？
A：不影响数据本身，weights / target / encrypted_flag 都是完整写进去的，
   只是 json.load 会失败，读之前补一个 '}' 就行。
```

## 三、这是个子集和问题

把问题翻译成数学语言：找 $x_i \in \{0,1\}$，使得

$$\sum_{i=0}^{39} x_i \cdot w_i = T$$

第一反应当然是暴力，但：

```
Q：40 个数，直接枚举所有子集呢？
A：2^40 ≈ 1.1 万亿，一台机器跑不动，得换方法。
```

不过我们还有个信息：每个权重都在 $10^{30}$ 左右（约 100 bit），目标和约 $1.67\times10^{31}$（约 104 bit）。子集和问题在**密度低**的时候解是唯一的，这里 40 个数的和空间比子集数大得多，所以解只有一组，不会有一堆候选需要筛选。

出题人标的是 `LLL`，造一个 41 维的格交给 fpylll 约化确实能出结果。但这里 `n=40` 实在不大，有更土也更省事的办法——**中间相遇（Meet in the Middle）**：把 40 个数劈成两半，各 20 个，两边各枚举 $2^{20}$ 种组合，一边建表，另一边查表，复杂度从 $2^{40}$ 掉到 $2^{21}$。

```
Q：为什么能这么拆？
A：设前半部分挑出的和为 s，那后半部分只需要凑出 T - s。
   把所有可能的 s 存进字典，后半部分每枚举一个和就去字典里找 T - s 在不在，在就说明拼上了。
```

## 四、写脚本跑中间相遇

新建 `mitm.py`：

```python
import json

# challenge.json 最后少了一个大括号，读之前先补上
text = open('challenge.json').read().strip()
if not text.endswith('}'):
    text += '}'
data = json.loads(text)

W = data['weights']
T = data['target']
print('重量个数:', len(W))
print('目标:', T)

HALF = 20

# 前 20 个重量能凑出来的所有和：和 -> 对应的选择方案
left = {}
for mask in range(1 << HALF):
    s = 0
    for i in range(HALF):
        if mask & (1 << i):
            s += W[i]
    left[s] = mask
print('左表大小:', len(left))

# 后 20 个也枚举一遍，看目标减去它剩下的部分在不在左表里
answer = None
for mask in range(1 << HALF):
    s = 0
    for i in range(HALF):
        if mask & (1 << i):
            s += W[HALF + i]
    if T - s in left:
        answer = (left[T - s], mask)
        break

lo, hi = answer
bits = []
for i in range(HALF):
    bits.append((lo >> i) & 1)
for i in range(HALF):
    bits.append((hi >> i) & 1)

print('解:', ''.join(str(b) for b in bits))
print('选的重量:', [i for i in range(40) if bits[i]])
print('和是否等于目标:', sum(b * w for b, w in zip(bits, W)) == T)

# 把 40 个 0/1 拼成一个整数，第 i 位对应第 i 个重量
key = 0
for i in range(40):
    key += bits[i] << i

print('key =', key)
print('key(hex) =', hex(key))
print('key(bytes) =', key.to_bytes(5, 'big').hex())
```

跑之前先进到 `secret/` 目录（脚本里用的是相对路径）：

```bash
$ cd secret
$ time python3 mitm.py
```

```
重量个数: 40
目标: 16657604446079629519682967403218
左表大小: 1048576
解: 1100101010010011010010010010001001100110
选的重量: [0, 1, 4, 6, 8, 11, 14, 15, 17, 20, 23, 26, 30, 33, 34, 37, 38]
和是否等于目标: True
key = 439237134675
key(hex) = 0x664492c953
key(bytes) = 664492c953
```

`time` 显示两秒左右就出来了，比想象中快。`解` 那串 0/1 从左到右是第 0 个到第 39 个重量选不选，数一下正好 17 个 1。

```
Q：脚本里 bits 顺序和 key 的位序是什么关系？
A：第 i 个 bit 对应第 i 个重量，bit 为 1 表示这个重量被选进去了。
   拼 key 的时候 bits[0] 放在最低位（<< 0），bits[39] 放在最高位，
   所以最后得到的是个 40 bit 的数 0x664492c953。
```

## 五、把 0/1 变成密钥

最后三行输出已经给了答案：

- 十进制：`439237134675`
- 十六进制：`0x664492c953`
- 5 个字节：`66 44 92 c9 53`（大端）

40 个 0/1 正好塞进 5 个字节，不多不少，这基本坐实了它就是密钥。

## 六、猜加密方式

现在就剩一段 31 字节的密文：

```bash
$ python3 -c "print(len(bytes.fromhex('840855bdee7cfc34f8745cec9ab417972f28dac36c0c59947ab7bff5ae8525')))"
```

```
31
```

而 flag 格式是 `NVR{...}`，31 个字符正好能写成 `NVR{` + 26 + `}`，长度对得上，说明**没有填充、不是分组加密**，多半是逐字节异或。

先试最朴素的那种——5 字节密钥循环铺满：

```python
ct = bytes.fromhex('840855bdee7cfc34f8745cec9ab417972f28dac36c0c59947ab7bff5ae8525')
key = bytes.fromhex('664492c953')
ks = (key * 7)[:31]
print(bytes(a ^ b for a, b in zip(ct, ks)))
```

```
b"\xe2L\xc7t\xbd\x1a\xb8\xa61':\xa8\x08}D\xf1k\xba\x13\x90\nH\xcb])\xd1\xfbgg\xd6C"
```

一堆乱码，不对。既然明文一定是 `NVR{` 开头，那就反过来推密钥流的前 4 个字节：

```bash
$ python3 -c "print(bytes(a ^ b for a, b in zip(bytes.fromhex('840855bd'), b'NVR{')).hex())"
```

```
ca5e07c6
```

也就是说密钥流的前四个字节是 `ca 5e 07 c6`。5 个字节当种子、哈希当密钥流是这类题最常见的写法，试一下 sha256：

```bash
$ python3 -c "import hashlib; print(hashlib.sha256(bytes.fromhex('664492c953')).hexdigest()[:8])"
```

```
ca5e07c6
```

**对上了。** 密钥流的生成方式是 `sha256(5 字节密钥)`，然后循环使用。

```
Q：为什么想到 sha256？
A：5 字节的密钥喂给 sha256 正好输出 32 字节，比 31 字节的明文长一点点，
   只要截前 31 字节就能当一次性密钥流，写起来一行，出题人很爱这么用。
   而且反推出来的 4 个字节直接对上了，基本没有第二种可能。
```

## 七、解密

新建 `dec.py`：

```python
import hashlib, json

text = open('challenge.json').read().strip()
if not text.endswith('}'):
    text += '}'
data = json.loads(text)

ct = bytes.fromhex(data['encrypted_flag'])
key = bytes.fromhex('664492c953')

print('密文长度:', len(ct))

# 先按最朴素的想法来：5 字节密钥循环铺满
ks = (key * 7)[:len(ct)]
plain = bytes(a ^ b for a, b in zip(ct, ks))
print('重复异或:', plain)

# 不对，换个思路：5 字节当种子，sha256 的结果当密钥流
ks = hashlib.sha256(key).digest()
print('sha256(key) =', ks.hex())
flag = bytes(a ^ b for a, b in zip(ct, ks))
print('解出来:', flag.decode())
```

```bash
$ python3 dec.py
```

```
密文长度: 31
重复异或: b"\xe2L\xc7t\xbd\x1a\xb8\xa61':\xa8\x08}D\xf1k\xba\x13\x90\nH\xcb])\xd1\xfbgg\xd6C"
sha256(key) = ca5e07c6a230b06b9e1d3288e9eb63ff4a77a9ab037e2dcb0cd2dc81c1f75885
解出来: NVR{LLL_finds_the_short_vector}
```

密钥流的前四个字节 `ca5e07c6` 和前面反推出来的完全一致，31 个字节能全部解成可打印字符，结尾正好是 `}`，没跑偏。

```
Q：为什么答案里写的是 LLL，我们却用中间相遇？
A：两条路都能拿到同一组 0/1。LLL 是造格、约化、取短向量，通用但要多装 fpylll；
   n=40 的时候中间相遇更直接，两秒跑完，结果完全一样。
   flag 里那句 LLL_finds_the_short_vector 算是出题人留的彩蛋。
```

## flag

```
NVR{LLL_finds_the_short_vector}
```

40 个数、一个和、5 字节密钥、一层 sha256 —— 格里的秘密就这么点东西。
