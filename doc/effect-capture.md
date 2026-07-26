# Effect Capture — 指针驱动的程序地形带

## 视觉机制

细分平面沿纵深铺开，经典三维 Perlin noise 产生高度；两组正弦函数偏移道路中心，
余弦幂函数控制中心谷地宽度。片元 shader 不直接定义主题色，而以顶点高度查询
一条调色板 LUT，再与 Three.js fog 合成。

## 最小接口

- 输入：时间、触点归一化 X/Y、`distortCenter`、`roadWidth`、`maxHeight`、`speed`、调色板纹理。
- 输出：带天空、雾和持续推进错觉的全屏 WebGL 地形。
- 运行控制：resize、像素比上限、页面可见性暂停。

## 性能

当前基线为 400×400 subdivisions，390×844 与 320×568 均运行通过。低档降级应先把细分降到 240×240，不得更换成 Canvas 路径或预渲染视频；调色板和 shader 合同保持不变。

## 许可证边界

源自 André Mattos / Codrops Interactive Landscape，固定 revision
`8d840044b3e14ffb65b39f56527b86b320b7e392`。允许集成和 build upon，
禁止 as-is 再分发或插件化出售；公开作品需保留可见原作链接。Three.js 和
WebGL Noise 的 MIT notice 必须随构建产物分发。

## 技能化结论

已在 Horizon Drift 中完成源码级还原、真实触屏闭环与两档移动端验证。
可晋升 `procedural-horizon-ribbon`，只封装 shader、LUT、指针映射、性能探针
和许可边界，不携带用户名、信标路线、HUD 或品牌。

