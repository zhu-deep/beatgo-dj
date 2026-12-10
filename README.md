# BeatGo DJ 模拟器

一个在浏览器里运行的双路 DJ 混音模拟器，支持真机式双输出监听、教学关卡和自由练习。

> 在线体验：https://dj-mixer-levels.app.workbuddy.host/?sharecode=X6W2IBLZGD

## 功能

- **双 Deck 混音**：A/B 两路独立播放、变速、循环、Hot Cue、打击垫
- **双输出监听**：外放（蓝牙音箱）与监听耳机分别走不同物理设备，CUE 从推子前取信号，推子拉到 0 也能预听
- **CUE / MIX / MST**：等功率交叉，决定耳机听 CUE 预听还是外放总输出，中间不掉音量
- **交叉推子曲线**：SHARP（陡，scratch 快速切）/ CONSTANT（等功率）/ SMOOTH（缓，长混音）
- **A/B BAL**：耳机里 A、B 两路的比例分配
- **DELAY**：外放/监听延迟补偿，解决蓝牙音箱延迟问题
- **LEVEL**：耳机总音量，独立于外放
- **教学模式**：25 关渐进式接歌练习，带实时对错判定
- **工具台**：内置练习曲 + 相位对拍表（BPM 差、拍点差、微调）
- **双轨对拍波形**：A 上 B 下叠加显示，三色分频波形、拍线/小节线、HOT CUE 与 LOOP 标记、
  节拍倒计时（4/8/16/32）、双 BPM + Camelot 调性相容提示、实时相位差读数
- **手动调 beat grid**：小节线判错时可前后挪一拍，**调整结果按歌曲记忆**（localStorage，下次载入自动恢复）
- **中英双语**：右上角一键切换

## 运行

### 方式一：本地服务器（推荐，FX 采样需要）

```bash
node start-server.js
```

然后浏览器打开 `http://127.0.0.1:8123/index.html`

Windows 用户可直接双击 `启动DJ模拟器.bat`。

### 方式二：直接打开

双击 `index.html` 也能运行，但受浏览器安全限制，`fx/` 目录下的 FX 采样读不到，PAD FX 打击垫会没声音。

## 双轨对拍波形操作

点顶栏 `⌁` 打开。

| 操作 | 说明 |
|---|---|
| 拖动标题栏 | 移动浮层 |
| 拖动波形（播放中） | 平移浏览前后段落，松手自动弹回播放头 |
| 拖动波形（暂停时） | 直接定位 |
| 单击波形 | 跳到点击位置 |
| 滚轮 | 缩放时间窗口（0.5~60 秒） |
| 小节 `A◀ A▶ B◀ B▶` | 该台小节线前后挪一拍（右键 = 复位自动检测） |
| 右下角拖动 | 调整窗口大小 |


## 双输出监听配置

需要浏览器能枚举多个音频输出设备：

1. 安装 [VB-Audio Virtual Cable](https://vb-audio.com/Cable/)（提供虚拟音频端点，让浏览器释放完整设备列表）
2. 点 SHIFT → 点 MASTER LEVEL → 弹出设备菜单
3. 分别选择「外放设备」和「监听设备」

> 注意：Edge/Chrome 在没有麦克风设备时，`enumerateDevices` 只会返回 1 个 `audiooutput`，无法使用 `setSinkId` 分流。

## 教学曲

`demo/` 目录下的练习曲音频体积较大，未包含在仓库中。可自行放入任意 mp3 文件，或用「工具台」里的内置练习曲（程序内合成）。

## 技术栈

- 纯前端：HTML + CSS + 原生 JavaScript
- Web Audio API（AudioContext / MediaStreamDestination / setSinkId）
- Tone.js（FX 效果链）

## 浏览器要求

Chrome / Edge 最新版。需要支持 `setSinkId`（音频输出设备切换）。

## 开源协议

[MIT License](LICENSE)
