---
title: 算法基础复习总结
date: 2026-12-30T20:33:58+08:00
slug: summary_of_algorithm_basis
categories:
  - notes
tags:
  - Tech
description: 计算复杂度，基础问题算法，算法思想，数据结构，与经典问题
math: true
comments: true
pin: false
draft: false
---
# 算法基础复习总结
---
引言（待完成）
***
## 算法复杂度
***
主要包括两方面考量，**时间复杂度**与**空间复杂度**。
表示为关于输入规模$n$的函数$T(n)\&M(n)$
### 常用渐进复杂度记号
- $f=O(g): \exists C>0 , n_0\in \mathbb{N}, \forall n\geq n_0, 0\leq f(n) \leq c\cdot g(n)$
- $f=\Omega(g): \exists C>0 , n_0\in \mathbb{N}, \forall n\geq n_0, c\cdot g(n)\leq f(n)$
- $f=o(g): \lim_{n\to \infty} f(n)/g(n) =0$
- $f=\omega(g): \lim_{n\to \inf} f(n)/g(n) =\infty$

### 递推式计算
由于算法设计中常用到递归的设计思想，此时容易得到关于复杂度的**递推式**，而我们需要解出其具体渐进复杂度，于是需要掌握求解递推式的方法。
有三类方法
1. 代入法：相当于用归纳法证不等式满足。
	1. 先猜出其渐进阶，然后直接代入。只要允许不等式满足的c能找到范围即可。
	2. 核心技巧是在只有低阶项消不掉时，在归纳假设里加入低阶项。
2. 递归树法：建立直觉，相当于暴力解递推式
	1. 假设递推式表示为$T(n) = \sum_{k=1}^{N} a_kT(n/b_k) +f(n)$
	2. 那么我们把式中$T(n/b_k)$也展开，不难发现这是一个$N$叉树。
	3. 第一层是$f(n)$，第二层是$\sum_{k=1}^{N} a_kf(n/b_k)$
	4. 不难发现，第$m$层的$\prod_{k=1}^{N} a_k^{i_k}\times f({n}/\prod_{k=1}^{N} b_k^{i_k})$的系数，相当于`m个数，其中有i_k个k,有多少种排列`,也就是$\frac{m!}{\prod_{k=1}^{N} i_k!}$，且其中$\sum_{k=1}^{N} i_k =m$
	5. 那么也就是说，第m层得到的是$[\sum_{k=1}^{N} a_kf(n/b_k)]^m$，注意其中函数相乘应该换成复合运算。
	6. 而$T(n)$是各层的和，且树高实际上会由整数限制，截断到有限层。
	7. 但我们不妨假设无限层，那就收敛到$T(n) = \sum_{k=1}^{N} a_kf(n/b_k)/[1-\sum_{k=1}^{N} a_kf(n/b_k)]$
3. 主定理法：递归树法的定理版。不过处理的是弱化版本，$T(n) = aT(n/b) +f(n)$
	1. $\exists \epsilon>0, f(n)=O(n^{\log_b a-\epsilon})$，此时叶节点主导，$T(n)=\Theta(n^{\log_b a})$
	2. $\exists k\in \mathbb{N},f(n)=\Theta(n^{\log_b a}\lg^k(n))$，则此时各层尺度一致，高$\lg n$，于是$T(n) = \Theta(n^{\log_b a}\lg^{k+1}(n))$
	3. $\exists \epsilon>0, f(n)=\Omega(n^{\log_b a+\epsilon})$，且$\exists c > 0,af(n/b) \leq cf(n)$，此时根节点主导，$T(n)=\Theta(f(n))$
### 摊还复杂度分析
算法复杂度分析一般针对最坏情况/平均（期望）情况。
但有的算法在每次执行时复杂度并不相同，我们希望也希望分析其平均情况。
这定义出摊还复杂度。
而渐进复杂度通常分析上界，于是我们引入**势能法**这一技巧。
[TODO]
***
## 基本问题
这里的基本问题指排序问题与选择第k小问题。
### 排序问题
有如下基于比较的排序算法
冒泡排序
遍历一次序列，每次将相邻元素中较大者换到序号更大一侧，这样每次遍历可以保证未排序元素中最大元素被移到序列末端。
复杂度$O(n^2)$
插入排序
快速排序
归并排序
shell排序
基数排序
计数排序
桶排序


