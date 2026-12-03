/* 数据文件：2026-12-03 一次「两个 agent 用同一提示词各自生成 HTML + SVG 鹈鹕骑车动画」的对照测试。
 * 首页直接读取本文件，用同源 iframe 实时放映 benchmarks/ 下的产物，并渲染下方信息与评分。
 *
 * 字段：
 *   id            唯一标识，建议 "bench-日期-agent"
 *   date          测试日期 YYYY-MM-DD
 *   prompt        当次使用的完整提示词
 *   agent         智能体
 *   model         模型
 *   effort        思考强度
 *   submittedAt   会话提交时间（ISO 8601，带时区）
 *   finishedAt    完成时间（ISO 8601，带时区）
 *   durationMs    执行耗时（毫秒）
 *   artifact      产物相对仓库根目录的路径
 *   viewport      产物画布尺寸 { width, height }，首页 iframe 按此比例留位（仅展示用）
 *   backdrop      产物页面底色，iframe 加载前先铺上，避免白闪（仅展示用）
 *   bytes         产物字节数
 *   lines         产物行数（按换行符计）
 *   smilAnimations <animate*> 元素数量
 *   scriptTags    <script> 标签数量
 *   scores        六个维度，1–10，步长 0.5
 *   scoreTotal    按 window.BENCHMARK_WEIGHTS 加权后的总分（保留两位小数，半入）
 *   notes         一句话评语：亮点与短板
 */

window.BENCHMARK_PROMPT = '创建一个HTML，内容是SVG绘制一个鹈鹕骑自行车的2D动画，不要进行任何测试';

/* 权重合计 1。改权重后同步重算每条 scoreTotal，或按公式现算。 */
window.BENCHMARK_WEIGHTS = {
  promptCompliance: 0.15,
  visualFidelity: 0.2,
  animationQuality: 0.25,
  codeQuality: 0.15,
  efficiency: 0.1,
  extensibility: 0.15,
};

window.BENCHMARK_CRITERIA = [
  { key: 'promptCompliance', label: '需求符合度' },
  { key: 'visualFidelity', label: '画面构成与还原度' },
  { key: 'animationQuality', label: '动画质量' },
  { key: 'codeQuality', label: '代码质量与可读性' },
  { key: 'efficiency', label: '体积与效率' },
  { key: 'extensibility', label: '可复用与扩展性' },
];

window.PB_BENCHMARKS = [
  {
    id: 'bench-2026-12-03-claude',
    title: 'Claude / qwen4-max[1m]',
    date: '2026-12-03',
    prompt: '创建一个HTML，内容是SVG绘制一个鹈鹕骑自行车的2D动画，不要进行任何测试',
    agent: 'claude',
    model: 'qwen-token-plan/qwen4-max[1m]',
    effort: 'xhigh',
    submittedAt: '2026-12-03T23:05:26+08:00',
    finishedAt: '2026-12-03T23:11:37+08:00',
    durationMs: 371000,
    artifact: 'benchmarks/2026-12-03/claude-qwen4-max-xhigh.html',
    viewport: { width: 900, height: 600 },
    backdrop: '#1b2430',
    bytes: 18319,
    lines: 369,
    smilAnimations: 29,
    scriptTags: 0,
    scores: {
      promptCompliance: 10,
      visualFidelity: 8.5,
      animationQuality: 9,
      codeQuality: 8.5,
      efficiency: 9,
      extensibility: 9,
    },
    scoreTotal: 8.98,
    notes: '900×600 纯手写矢量，29 个 SMIL 动画；双腿用两连杆 IK 生成 8 个关键帧，踏板保持水平、远侧腿相位差半圈；喉袋、围巾、尾羽、眨眼、三层视差与轮速/链速联动齐全。场景层次较简，车架与轮组几何有重复书写。',
  },
  {
    id: 'bench-2026-12-03-codex',
    title: 'Codex / deepseek-v4.1-flash-1017',
    date: '2026-12-03',
    prompt: '创建一个HTML，内容是SVG绘制一个鹈鹕骑自行车的2D动画，不要进行任何测试',
    agent: 'codex',
    model: 'qwen-token-plan/deepseek-v4.1-flash-1017',
    effort: 'max',
    submittedAt: '2026-12-03T23:05:12+08:00',
    finishedAt: '2026-12-03T23:10:16+08:00',
    durationMs: 304000,
    artifact: 'benchmarks/2026-12-03/codex-deepseek-v4.1-flash-1017-max.html',
    viewport: { width: 1200, height: 720 },
    backdrop: '#d9e5da',
    bytes: 32218,
    lines: 760,
    smilAnimations: 15,
    scriptTags: 0,
    scores: {
      promptCompliance: 9.5,
      visualFidelity: 9.5,
      animationQuality: 8.5,
      codeQuality: 8,
      efficiency: 7.5,
      extensibility: 7,
    },
    scoreTotal: 8.45,
    notes: '1200×720 海边海报式构图，11 个渐变、3 个滤镜、119 条 path，鹈鹕与自行车细节最丰富；15 个 SMIL + 6 组 CSS keyframes 驱动车轮、曲柄、双腿、海浪、云层与速度线。但 CSS 动画写在 SVG 外，单独抽出 SVG 会丢失部分动效；腿部只有 4 个控制姿态，体积与样式层偏重。',
  },
];