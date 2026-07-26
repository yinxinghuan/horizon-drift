# 技术文档

## 1. 技术栈

- Vite 6 + TypeScript：产品状态、身份解析、相对路径构建。
- Three.js r98 classic build + Sky shader：固定上游渲染环境。
- WebGL / GLSL：Perlin 顶点位移、调色板采样与雾。
- 原生 Pointer Events / DOM：三信标路线、响应式 HUD 与双语。

## 2. 目录结构

- `index.html`：上游 vertex / fragment shader、画布与产品 DOM。
- `public/js/demo1.js`：固定 revision 的 demo 1 场景、输入映射和渲染循环。
- `public/js/vendor/`：Three.js r98 与 Sky shader。
- `public/img/pallete5.png`：上游色带 LUT；属于不可替换的材质基础纹理。
- `src/main.ts`：用户名回退、信标状态机和重置。
- `src/shared/runtime/bridge.ts`：Aigram canonical API bridge。
- `src/style.css`：安全区、长用户名、信标和基线隔离。
- `_qa/capture.mjs`：双尺寸、长用户名、平台桥真实姓名、完成态和基线自动验证。

## 3. 核心模块

上游 shader 每帧按时间推进三维经典噪声，通过触点 X 改变道路中心、Y 改变道路宽度，再以 `pallete5.png` 按顶点位移采样颜色。产品修改仅将设备像素比限制为 1.5，并在页面隐藏时跳过绘制；地形几何、相机、天空、雾和参数保持 demo 1。

身份解析顺序为 `?user_name=` → `callAigramAPI()` 的
`/note/telegram/user/get/info/by/telegram_id?telegram_id=…` → `AlterU`。
资料主字段为 `data.name`，`data.user_name` 仅兼容。平台外固定展示 `AlterU`，
不把仓库作者当玩家；资料体存在时不再额外用顶层状态字段阻断姓名。

路线状态为 `progress: 0…3`。按压指针进入当前信标 36px 半径后推进；三个目标按序排列，完成后保留原渲染循环。`?baseline=1` 保留 `Upgrade / Version 5.5` 并隐藏产品 UI。

## 4. 扩展点

- 改路线和目标半径：`src/main.ts` 的 `checkBeacon()` 与 `src/style.css` 的三个 beacon 坐标。
- 调地形：`public/js/demo1.js` 的 uniforms；改 shader 必须同步更新 `index.html` 并重做基线对照。
- 换调色板：替换 `public/img/pallete5.png`，保持一维高度 LUT 语义。
- 调身份排版：`fitName()` 和 `--name-size` 分档。
- 加存档/统计：在 `progress === 3` 分支异步接入，不能阻塞信标即时反馈。

## 5. 启动交接

`public/js/demo1.js` 首次 `renderer.render()` 后设置 `window.__horizonVisualReady` 并发送 `horizon-first-frame`。`src/main.ts` 同时支持事件和早到 flag，随后设置 `body[data-visual-ready=true]`，让原 overlay 与内联启动桥同步淡出。交接依据真实帧，不使用固定延时猜测。
