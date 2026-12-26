/* ==========================================================================
   实验八 · Canvas 基础与 DOM 事件 —— 邀请函分步绘制器
   逻辑尺寸 540 × 960，按 2 倍屏初始化（1080 × 1920），setTransform 统一缩放。
   7 个绘制函数：背景 → 坐标系 → 直线 → 矩形 → 弧形 → 文本 → 图像
   ========================================================================== */

const W = 540, H = 960, DPR = 2;                 // 逻辑尺寸与倍率

const canvas = document.querySelector('#scene');
canvas.width = W * DPR;                           // 位图像素 1080
canvas.height = H * DPR;                          // 位图像素 1920
const ctx = canvas.getContext('2d');              // 取得 2D 绘图上下文
ctx.setTransform(DPR, 0, 0, DPR, 0, 0);           // 之后按 540×960 逻辑坐标绘制

/* ---------- 邀请函文案与布局数据 ---------- */
const GUESTS = [
  { name: '陈知远', role: '校学生会 · 主席', initial: '陈', grad: ['#818CF8', '#4F46E5'] },
  { name: '林晚晴', role: '文学与传媒学院 · 讲师', initial: '林', grad: ['#F472B6', '#DB2777'] },
  { name: '周屿', role: '2024 级 · 国奖得主', initial: '周', grad: ['#34D399', '#0E9F6E'] },
  { name: '苏禾', role: '独立摄影师', initial: '苏', grad: ['#FBBF24', '#F97316'] }
];

const INFO_BLOCKS = [
  { icon: 'calendar', label: '日期', value: '12.20 周六' },
  { icon: 'clock', label: '时间', value: '14:00 开始' },
  { icon: 'pin', label: '地点', value: '图书馆报告厅' }
];

const TIMELINE = [
  { time: '13:30', title: '签到入场', desc: '领取资料，兑换饮品券' },
  { time: '14:00', title: '主题分享', desc: '关于热爱与坚持的 3 个故事' },
  { time: '15:30', title: '午休 · 茶歇', desc: '点心与自由交流' },
  { time: '16:10', title: '圆桌对谈', desc: '与嘉宾面对面聊十分钟' }
];

const TIMELINE_DOTS = [410, 462, 514, 566];       // 时间轴 4 个圆点的 y 坐标
const INFO_X = [60, 204, 348];                    // 3 张信息块的 x 坐标
const INFO_Y = 262, INFO_W = 132, INFO_H = 68;

function guestRect(i) {                           // 4 张嘉宾小卡的位置
  const col = i % 2, row = Math.floor(i / 2);
  return { x: 60 + col * 216, y: 664 + row * 88, w: 204, h: 78 };
}

/* ==========================================================================
   1. 背景：线性渐变 + 径向柔光
   ========================================================================== */
function drawBackground() {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#EEF1FF');
  g.addColorStop(0.55, '#F4F0FF');
  g.addColorStop(1, '#FFF3F5');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);

  const r1 = ctx.createRadialGradient(430, 96, 0, 430, 96, 260);
  r1.addColorStop(0, 'rgba(139,92,246,.38)');
  r1.addColorStop(1, 'rgba(139,92,246,0)');
  ctx.fillStyle = r1;
  ctx.fillRect(0, 0, W, H);

  const r2 = ctx.createRadialGradient(70, 880, 0, 70, 880, 300);
  r2.addColorStop(0, 'rgba(99,102,241,.30)');
  r2.addColorStop(1, 'rgba(99,102,241,0)');
  ctx.fillStyle = r2;
  ctx.fillRect(0, 0, W, H);

  const r3 = ctx.createRadialGradient(480, 760, 0, 480, 760, 220);
  r3.addColorStop(0, 'rgba(244,114,182,.20)');
  r3.addColorStop(1, 'rgba(244,114,182,0)');
  ctx.fillStyle = r3;
  ctx.fillRect(0, 0, W, H);
}

/* ==========================================================================
   2. 坐标系：54px 网格、刻度与目标点虚线投影
   ========================================================================== */
function drawCoordinateGuide() {
  ctx.save();
  ctx.strokeStyle = 'rgba(79,70,229,.13)';
  ctx.lineWidth = 1;

  for (let x = 54; x < W; x += 54) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, H);
    ctx.stroke();
  }
  for (let y = 54; y < H; y += 54) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(W, y);
    ctx.stroke();
  }

  ctx.font = '500 9px "Cascadia Code", Consolas, monospace';
  ctx.fillStyle = 'rgba(79,70,229,.55)';
  ctx.textBaseline = 'top';
  ctx.textAlign = 'left';
  for (let x = 54; x < W; x += 54) ctx.fillText(String(x), x + 3, 3);
  for (let y = 54; y < H; y += 54) ctx.fillText(String(y), 3, y + 2);

  const targets = [
    { x: 36, y: 36, label: '卡片左上 (36, 36)', lx: 46, ly: 24 },
    { x: 270, y: 138, label: '标题中心 (270, 138)', lx: 280, ly: 122 },
    { x: 112, y: 410, label: '时间轴圆点 (112, 410)', lx: 122, ly: 396 },
    { x: 102, y: 703, label: '头像中心 (102, 703)', lx: 112, ly: 688 }
  ];

  ctx.strokeStyle = 'rgba(225,29,72,.40)';
  ctx.lineWidth = 1;
  ctx.setLineDash([4, 5]);
  targets.forEach(t => {
    ctx.beginPath();
    ctx.moveTo(0, t.y);
    ctx.lineTo(t.x, t.y);
    ctx.moveTo(t.x, 0);
    ctx.lineTo(t.x, t.y);
    ctx.stroke();
  });
  ctx.setLineDash([]);

  targets.forEach(t => {
    ctx.beginPath();
    ctx.arc(t.x, t.y, 3.5, 0, Math.PI * 2);
    ctx.fillStyle = '#E11D48';
    ctx.fill();

    ctx.font = '700 10px "Microsoft YaHei", sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.lineWidth = 3;
    ctx.strokeStyle = 'rgba(255,255,255,.9)';
    ctx.strokeText(t.label, t.lx, t.ly);
    ctx.fillStyle = '#E11D48';
    ctx.fillText(t.label, t.lx, t.ly);
  });

  ctx.restore();
}

/* ==========================================================================
   3. 直线：主题装饰线、卡片分割线、时间轴 4 段线（午休段用虚线）
   ========================================================================== */
function drawLineLayer() {
  // 主题装饰线
  const lg = ctx.createLinearGradient(210, 0, 330, 0);
  lg.addColorStop(0, 'rgba(79,70,229,0)');
  lg.addColorStop(0.5, '#6366F1');
  lg.addColorStop(1, 'rgba(79,70,229,0)');
  ctx.strokeStyle = lg;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(210, 244);
  ctx.lineTo(330, 244);
  ctx.stroke();

  // 卡片分割线
  ctx.strokeStyle = 'rgba(79,70,229,.16)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(60, 378);
  ctx.lineTo(480, 378);
  ctx.moveTo(60, 646);
  ctx.lineTo(480, 646);
  ctx.stroke();

  // 时间轴 4 段线：前三段实线，午休段（514→566）虚线
  ctx.strokeStyle = 'rgba(79,70,229,.55)';
  ctx.lineWidth = 2;
  ctx.lineCap = 'round';

  ctx.beginPath();
  ctx.moveTo(112, TIMELINE_DOTS[0]);
  ctx.lineTo(112, TIMELINE_DOTS[1]);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(112, TIMELINE_DOTS[1]);
  ctx.lineTo(112, TIMELINE_DOTS[2]);
  ctx.stroke();

  ctx.setLineDash([5, 7]);                        // 午休段用虚线
  ctx.beginPath();
  ctx.moveTo(112, TIMELINE_DOTS[2]);
  ctx.lineTo(112, TIMELINE_DOTS[3]);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.beginPath();
  ctx.moveTo(112, TIMELINE_DOTS[3]);
  ctx.lineTo(112, 600);
  ctx.stroke();
}

/* ==========================================================================
   4. 矩形：胶囊标签、3 张信息块、毛玻璃大卡片、4 张嘉宾小卡、渐变胶囊按钮
   ========================================================================== */
function drawRectLayer() {
  // 毛玻璃大卡片
  ctx.save();
  ctx.shadowColor = 'rgba(60,52,140,.16)';
  ctx.shadowBlur = 40;
  ctx.shadowOffsetY = 18;
  ctx.beginPath();
  ctx.roundRect(36, 36, 468, 888, 28);
  ctx.fillStyle = 'rgba(255,255,255,.72)';
  ctx.fill();
  ctx.restore();

  ctx.beginPath();
  ctx.roundRect(36.5, 36.5, 467, 887, 28);
  ctx.strokeStyle = 'rgba(255,255,255,.9)';
  ctx.lineWidth = 1;
  ctx.stroke();

  // 顶部胶囊标签
  ctx.beginPath();
  ctx.roundRect(60, 62, 132, 24, 12);
  ctx.fillStyle = 'rgba(99,102,241,.12)';
  ctx.fill();

  // 3 张信息块
  INFO_X.forEach((x, i) => {
    ctx.beginPath();
    ctx.roundRect(x, INFO_Y, INFO_W, INFO_H, 16);
    ctx.fillStyle = 'rgba(255,255,255,.66)';
    ctx.fill();
    ctx.beginPath();
    ctx.roundRect(x + 0.5, INFO_Y + 0.5, INFO_W - 1, INFO_H - 1, 16);
    ctx.strokeStyle = 'rgba(99,102,241,.14)';
    ctx.lineWidth = 1;
    ctx.stroke();

    // 小药丸装饰（日期/时间/地点）
    ctx.beginPath();
    ctx.roundRect(x + 104, INFO_Y + 14, 14, 4, 2);
    ctx.fillStyle = 'rgba(99,102,241,.28)';
    ctx.fill();
  });

  // 4 张嘉宾小卡
  GUESTS.forEach((g, i) => {
    const r = guestRect(i);
    ctx.beginPath();
    ctx.roundRect(r.x, r.y, r.w, r.h, 18);
    ctx.fillStyle = 'rgba(255,255,255,.72)';
    ctx.fill();
    ctx.beginPath();
    ctx.roundRect(r.x + 0.5, r.y + 0.5, r.w - 1, r.h - 1, 18);
    ctx.strokeStyle = 'rgba(99,102,241,.16)';
    ctx.lineWidth = 1;
    ctx.stroke();
  });

  // 渐变胶囊按钮
  ctx.save();
  ctx.shadowColor = 'rgba(79,70,229,.32)';
  ctx.shadowBlur = 24;
  ctx.shadowOffsetY = 10;
  const bg = ctx.createLinearGradient(170, 856, 370, 900);
  bg.addColorStop(0, '#4F46E5');
  bg.addColorStop(1, '#7C3AED');
  ctx.beginPath();
  ctx.roundRect(170, 856, 200, 44, 22);
  ctx.fillStyle = bg;
  ctx.fill();
  ctx.restore();
}

/* ==========================================================================
   5. 弧形：同心光环、时间轴圆点、4 个渐变圆形头像、日历/时钟/定位图标
   ========================================================================== */
function drawIcon(type, cx, cy) {
  ctx.save();
  ctx.fillStyle = 'rgba(99,102,241,.12)';
  ctx.strokeStyle = '#6366F1';
  ctx.lineWidth = 1.4;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  ctx.beginPath();
  ctx.arc(cx, cy, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  if (type === 'calendar') {
    ctx.beginPath();
    ctx.roundRect(cx - 4.5, cy - 3.6, 9, 8, 1.6);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx - 4.5, cy - 1);
    ctx.lineTo(cx + 4.5, cy - 1);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx - 2.4, cy - 5.4);
    ctx.lineTo(cx - 2.4, cy - 3.2);
    ctx.moveTo(cx + 2.4, cy - 5.4);
    ctx.lineTo(cx + 2.4, cy - 3.2);
    ctx.stroke();
  } else if (type === 'clock') {
    ctx.beginPath();
    ctx.arc(cx, cy, 4.6, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx, cy - 2.4);
    ctx.lineTo(cx, cy);
    ctx.lineTo(cx + 2, cy + 1);
    ctx.stroke();
  } else {                                        // 定位
    ctx.beginPath();
    ctx.arc(cx, cy - 1.6, 3.4, Math.PI * 0.75, Math.PI * 2.25);
    ctx.lineTo(cx, cy + 4.8);
    ctx.closePath();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx, cy - 1.6, 1.2, 0, Math.PI * 2);
    ctx.fillStyle = '#6366F1';
    ctx.fill();
  }
  ctx.restore();
}

function drawArcLayer() {
  // 同心光环（右上角的装饰）
  ctx.save();
  [40, 62, 84].forEach((r, i) => {
    ctx.beginPath();
    ctx.arc(404, 118, r, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(99,102,241,' + (0.16 - i * 0.04) + ')';
    ctx.lineWidth = 1.2;
    ctx.stroke();
  });
  ctx.restore();

  // 时间轴圆点 + 光环
  TIMELINE_DOTS.forEach(y => {
    ctx.beginPath();
    ctx.arc(112, y, 14, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(79,70,229,.10)';
    ctx.fill();

    ctx.beginPath();
    ctx.arc(112, y, 14, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(79,70,229,.26)';
    ctx.lineWidth = 1.4;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(112, y, 6.5, 0, Math.PI * 2);
    ctx.fillStyle = '#4F46E5';
    ctx.fill();

    ctx.beginPath();
    ctx.arc(112, y, 2.2, 0, Math.PI * 2);
    ctx.fillStyle = '#fff';
    ctx.fill();
  });

  // 日历 / 时钟 / 定位图标
  INFO_BLOCKS.forEach((b, i) => {
    drawIcon(b.icon, INFO_X[i] + 26, INFO_Y + 24);
  });

  // 4 个渐变圆形头像
  GUESTS.forEach((g, i) => {
    const r = guestRect(i);
    const cx = r.x + 42, cy = r.y + 39;
    const grad = ctx.createLinearGradient(cx - 24, cy - 24, cx + 24, cy + 24);
    grad.addColorStop(0, g.grad[0]);
    grad.addColorStop(1, g.grad[1]);

    ctx.beginPath();
    ctx.arc(cx, cy, 24, 0, Math.PI * 2);
    ctx.fillStyle = grad;
    ctx.fill();

    ctx.beginPath();
    ctx.arc(cx, cy, 25.5, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255,255,255,.9)';
    ctx.lineWidth = 2;
    ctx.stroke();
  });
}

/* ==========================================================================
   6. 文本：渐变主标题、中文标题、主题行、议程、嘉宾、RSVP 文字
   ========================================================================== */
function drawTextLayer() {
  ctx.textBaseline = 'middle';

  // 顶部胶囊标签文字
  ctx.textAlign = 'center';
  ctx.font = '700 9.5px "Microsoft YaHei", sans-serif';
  ctx.fillStyle = '#4F46E5';
  ctx.fillText('I N V I T A T I O N  2 0 2 6', 126, 74.5);

  // 渐变主标题
  const tg = ctx.createLinearGradient(150, 110, 390, 166);
  tg.addColorStop(0, '#4338CA');
  tg.addColorStop(0.5, '#7C3AED');
  tg.addColorStop(1, '#DB2777');
  ctx.font = '800 54px "Microsoft YaHei", sans-serif';
  ctx.fillStyle = tg;
  ctx.fillText('向光而行', 270, 140);

  // 中文标题与主题行
  ctx.font = '700 20px "Microsoft YaHei", sans-serif';
  ctx.fillStyle = '#2A2D4E';
  ctx.fillText('2026 青年成长分享会', 270, 184);

  ctx.font = '400 13px "Microsoft YaHei", sans-serif';
  ctx.fillStyle = '#70749A';
  ctx.fillText('把热爱，讲给同频的人听', 270, 216);

  // 信息块：标签 + 数值
  ctx.textAlign = 'left';
  INFO_BLOCKS.forEach((b, i) => {
    const x = INFO_X[i];
    ctx.font = '600 10.5px "Microsoft YaHei", sans-serif';
    ctx.fillStyle = '#8A8FB5';
    ctx.fillText(b.label, x + 44, INFO_Y + 25);

    ctx.font = '700 13px "Microsoft YaHei", sans-serif';
    ctx.fillStyle = '#2A2D4E';
    ctx.fillText(b.value, x + 18, INFO_Y + 49);
  });

  // 区块标题
  ctx.textAlign = 'left';
  ctx.font = '700 13px "Microsoft YaHei", sans-serif';
  ctx.fillStyle = '#4F46E5';
  ctx.fillText('活动议程', 60, 362);
  ctx.fillText('分享嘉宾', 60, 630);

  ctx.textAlign = 'right';
  ctx.font = '600 9.5px "Cascadia Code", Consolas, monospace';
  ctx.fillStyle = '#A3A7C6';
  ctx.fillText('A G E N D A', 480, 362);
  ctx.fillText('G U E S T S', 480, 630);

  // 时间轴：时间 + 标题 + 说明
  TIMELINE.forEach((item, i) => {
    const y = TIMELINE_DOTS[i];

    ctx.textAlign = 'right';
    ctx.font = '700 12px "Cascadia Code", Consolas, monospace';
    ctx.fillStyle = '#6D4AE8';
    ctx.fillText(item.time, 96, y);

    ctx.textAlign = 'left';
    ctx.font = '700 14.5px "Microsoft YaHei", sans-serif';
    ctx.fillStyle = '#24274A';
    ctx.fillText(item.title, 134, y - 8);

    ctx.font = '400 11.5px "Microsoft YaHei", sans-serif';
    ctx.fillStyle = '#7A7F9E';
    ctx.fillText(item.desc, 134, y + 13);
  });

  // 嘉宾：头像首字 + 姓名 + 身份
  GUESTS.forEach((g, i) => {
    const r = guestRect(i);
    const cx = r.x + 42, cy = r.y + 39;

    ctx.textAlign = 'center';
    ctx.font = '800 20px "Microsoft YaHei", sans-serif';
    ctx.fillStyle = '#fff';
    ctx.fillText(g.initial, cx, cy + 1);

    ctx.textAlign = 'left';
    ctx.font = '700 14px "Microsoft YaHei", sans-serif';
    ctx.fillStyle = '#24274A';
    ctx.fillText(g.name, r.x + 78, r.y + 30);

    ctx.font = '400 10.5px "Microsoft YaHei", sans-serif';
    ctx.fillStyle = '#7A7F9E';
    ctx.fillText(g.role, r.x + 78, r.y + 52);
  });

  // 按钮文字与 RSVP 尾注
  ctx.textAlign = 'center';
  ctx.font = '700 14px "Microsoft YaHei", sans-serif';
  ctx.fillStyle = '#fff';
  ctx.fillText('立即报名  →', 270, 878);

  ctx.font = '500 10.5px "Microsoft YaHei", sans-serif';
  ctx.fillStyle = '#8A8FB5';
  ctx.fillText('RSVP · 期待与你相遇', 270, 912);
}

/* ==========================================================================
   7. 图像：离屏画布生成头像小图 → clip 裁圆 → drawImage；
           离屏颗粒小图 → createPattern 平铺整页
   ========================================================================== */
const avatarCache = new Map();
const grainPatternCache = { pattern: null };

function createAvatar(guest) {
  const size = 144;
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const g = c.getContext('2d');

  const grad = g.createLinearGradient(0, 0, size, size);
  grad.addColorStop(0, guest.grad[0]);
  grad.addColorStop(1, guest.grad[1]);
  g.fillStyle = grad;
  g.fillRect(0, 0, size, size);

  const rg = g.createRadialGradient(size * 0.3, size * 0.22, 0, size * 0.3, size * 0.22, size * 0.9);
  rg.addColorStop(0, 'rgba(255,255,255,.48)');
  rg.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = rg;
  g.fillRect(0, 0, size, size);

  g.fillStyle = 'rgba(255,255,255,.28)';
  g.beginPath();
  g.arc(size * 0.8, size * 0.22, size * 0.16, 0, Math.PI * 2);
  g.fill();
  g.beginPath();
  g.arc(size * 0.16, size * 0.82, size * 0.1, 0, Math.PI * 2);
  g.fill();

  g.font = '800 70px "Microsoft YaHei", sans-serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillStyle = '#fff';
  g.fillText(guest.initial, size / 2, size / 2 + 4);

  return c;
}

function getGrainPattern() {
  if (grainPatternCache.pattern) return grainPatternCache.pattern;

  const size = 112;                               // 逻辑尺寸的瓦片，按 DPR 绘制后不糊
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const g = c.getContext('2d');

  let seed = 20261220;
  const rnd = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  for (let i = 0; i < 140; i++) {
    const x = rnd() * size, y = rnd() * size, r = 0.5 + rnd() * 1.1;
    g.fillStyle = i % 3 === 0 ? 'rgba(255,255,255,.55)' : 'rgba(79,70,229,.10)';
    g.beginPath();
    g.arc(x, y, r, 0, Math.PI * 2);
    g.fill();
  }

  grainPatternCache.pattern = ctx.createPattern(c, 'repeat');
  return grainPatternCache.pattern;
}

function drawImageLayer() {
  // 离屏画布生成头像 → clip 裁圆 → drawImage
  GUESTS.forEach((g, i) => {
    if (!avatarCache.has(i)) avatarCache.set(i, createAvatar(g));
    const avatar = avatarCache.get(i);
    const r = guestRect(i);
    const cx = r.x + 42, cy = r.y + 39;

    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, 24, 0, Math.PI * 2);
    ctx.clip();
    ctx.drawImage(avatar, cx - 24, cy - 24, 48, 48);
    ctx.restore();
  });

  // 离屏颗粒小图 → createPattern 平铺整页
  ctx.save();
  ctx.globalAlpha = 0.55;
  ctx.fillStyle = getGrainPattern();
  ctx.fillRect(0, 0, W, H);
  ctx.restore();
}

/* ==========================================================================
   分步渲染：先 clearRect 清屏，再按图层顺序（背景→坐标网格→直线→矩形→弧形→文本→图像）
   把第 1 步到目标步全部重画一遍
   ========================================================================== */
function renderScene(step) {
  ctx.clearRect(0, 0, W, H);                      // 清屏，防止新旧图层叠加
  if (step >= 1) drawBackground();                // 渐变底色与柔光
  if (step >= 2) drawCoordinateGuide();           // 网格、刻度与目标点
  if (step >= 3) drawLineLayer();                 // 时间轴与分割线
  if (step >= 4) drawRectLayer();                 // 圆角卡片与胶囊按钮
  if (step >= 5) drawArcLayer();                  // 圆形头像、圆点与光环
  if (step >= 6) drawTextLayer();                 // 渐变标题与正文
  if (step >= 7) drawImageLayer();                // 头像图与颗粒纹理
}

/* ==========================================================================
   步骤说明数据：标题、API 标签、关键代码、易错点
   ========================================================================== */
const STEPS = [
  {
    no: '0',
    title: '准备开始',
    desc: '点击左侧的步骤按钮，从渐变背景开始，一层一层把邀请函画出来。画布逻辑尺寸为 540 × 960，按 2 倍屏初始化。',
    tags: ['beginPath()', 'fillText()', 'classList'],
    code: '// 选择左侧 5.1 介绍，开始第一步\n// 画布逻辑尺寸 540 × 960\n// 位图像素 1080 × 1920',
    pitfalls: [
      'Canvas 是一张位图，没有“删除某个图形”的接口，切换步骤只能整体重画。',
      '画布的逻辑尺寸和 CSS 显示尺寸是两套尺寸，别混着用。'
    ]
  },
  {
    no: '5.1',
    title: '背景：线性渐变与径向柔光',
    desc: '先用线性渐变铺满画布，再用三处径向柔光让邀请函有通透的底子。',
    tags: ['createLinearGradient', 'createRadialGradient', 'addColorStop', 'fillRect'],
    code: "const g = ctx.createLinearGradient(0, 0, 0, H);\ng.addColorStop(0, '#EEF1FF');\ng.addColorStop(1, '#FFF3F5');\nctx.fillStyle = g;\nctx.fillRect(0, 0, W, H);\n\nconst r = ctx.createRadialGradient(430, 96, 0, 430, 96, 260);\nr.addColorStop(0, 'rgba(139,92,246,.38)');\nr.addColorStop(1, 'rgba(139,92,246,0)');",
    pitfalls: [
      '渐变坐标按当前坐标系写，setTransform 之后用 540 × 960 的逻辑坐标。',
      'addColorStop 的颜色要带透明度，柔光边缘才会自然过渡到透明。'
    ]
  },
  {
    no: '5.2',
    title: '坐标系：54px 网格、刻度与目标点',
    desc: '用 54px 的网格把坐标系画出来，再给卡片、标题、时间轴、头像四个关键点画上虚线投影。',
    tags: ['beginPath', 'moveTo', 'lineTo', 'stroke', 'setLineDash'],
    code: "ctx.strokeStyle = 'rgba(79,70,229,.13)';\nctx.lineWidth = 1;\nfor (let x = 54; x < W; x += 54) {\n  ctx.beginPath();\n  ctx.moveTo(x, 0);\n  ctx.lineTo(x, H);\n  ctx.stroke();\n}\nctx.setLineDash([4, 5]);",
    pitfalls: [
      '每条线都必须先 beginPath()，否则上一段路径会被一起重复描边。',
      '网格间距是逻辑坐标下的 54px，不是位图像素下的 54px。',
      '虚线用完要用 setLineDash([]) 恢复实线。'
    ]
  },
  {
    no: '5.3.1',
    title: '直线：装饰线、分割线与时间轴',
    desc: '画上主题装饰线、两条卡片分割线，以及时间轴的 4 段线——中间午休那一段用虚线表示。',
    tags: ['moveTo', 'lineTo', 'stroke', 'lineWidth', 'setLineDash'],
    code: "ctx.beginPath();\nctx.moveTo(112, 410);\nctx.lineTo(112, 462);\nctx.strokeStyle = 'rgba(79,70,229,.55)';\nctx.lineWidth = 2;\nctx.stroke();\n\nctx.setLineDash([5, 7]);   // 午休段虚线",
    pitfalls: [
      '圆点还没画，线先画没问题，但圆点要盖在线上，所以圆弧图层在后面。',
      'lineCap 设成 round 后线头更圆润，用完可以恢复默认值。'
    ]
  },
  {
    no: '5.3.2',
    title: '矩形：卡片、信息块与胶囊按钮',
    desc: '毛玻璃大卡片、3 张信息块、4 张嘉宾小卡、渐变胶囊按钮都在这一层，圆角统一用 roundRect()。',
    tags: ['roundRect', 'fill', 'stroke', 'shadowBlur', 'save', 'restore'],
    code: "ctx.beginPath();\nctx.roundRect(36, 36, 468, 888, 28);\nctx.fillStyle = 'rgba(255,255,255,.72)';\nctx.fill();\n\nctx.save();\nctx.shadowColor = 'rgba(60,52,140,.16)';\nctx.shadowBlur = 40;\nctx.beginPath();\nctx.roundRect(36, 36, 468, 888, 28);\nctx.fill();\nctx.restore();",
    pitfalls: [
      'roundRect() 只是为路径添加圆角，调用前要 beginPath()，调用后再 fill()。',
      '设置了阴影后，后续图形也会带上阴影，用完记得 restore()。',
      '卡片要先画，圆点、光环后画，否则会被卡片盖住。'
    ]
  },
  {
    no: '5.3.3',
    title: '弧形：光环、圆点、头像与图标',
    desc: '时间轴圆点带一圈光环，嘉宾头像画成渐变圆形，三张信息块左上角用 arc() 画日历、时钟、定位图标。',
    tags: ['arc', 'fill', 'stroke', 'Math.PI', 'lineWidth'],
    code: "ctx.beginPath();\nctx.arc(112, 410, 6.5, 0, Math.PI * 2);\nctx.fillStyle = '#4F46E5';\nctx.fill();\n\nctx.beginPath();\nctx.arc(112, 410, 14, 0, Math.PI * 2);\nctx.strokeStyle = 'rgba(79,70,229,.26)';\nctx.stroke();",
    pitfalls: [
      'arc 的角度单位是弧度，整圆写 Math.PI * 2，不是 360。',
      '填充后想再描边，必须重新 beginPath() 走一遍路径。',
      '圆形头像用 clip() 裁切后，别忘记 restore() 恢复画布状态。'
    ]
  },
  {
    no: '5.3.4',
    title: '文本：渐变标题与正文',
    desc: '渐变主标题、中文标题、主题行、议程、嘉宾信息、按钮文字与 RSVP 尾注都在这一层。',
    tags: ['fillText', 'textAlign', 'textBaseline', 'font', 'measureText'],
    code: "const tg = ctx.createLinearGradient(150, 110, 390, 166);\ntg.addColorStop(0, '#4338CA');\ntg.addColorStop(1, '#DB2777');\nctx.font = '800 54px \"Microsoft YaHei\"';\nctx.textAlign = 'center';\nctx.textBaseline = 'middle';\nctx.fillStyle = tg;\nctx.fillText('向光而行', 270, 140);",
    pitfalls: [
      'fillText 的 y 默认是基线位置，用 textBaseline = middle 才能垂直居中。',
      'textAlign 是全局状态，改完记得给下一段文字重新设置。',
      '渐变文字要先 createLinearGradient，再赋给 fillStyle。'
    ]
  },
  {
    no: '5.3.5',
    title: '图像：离屏头像与颗粒纹理',
    desc: '用离屏画布生成 4 张头像小图，经 clip() 裁圆后用 drawImage() 画进头像；再用离屏颗粒小图 createPattern() 平铺整页。',
    tags: ['createElement', 'clip', 'drawImage', 'createPattern', 'globalAlpha'],
    code: "ctx.save();\nctx.beginPath();\nctx.arc(102, 703, 24, 0, Math.PI * 2);\nctx.clip();\nctx.drawImage(avatar, 78, 679, 48, 48);\nctx.restore();\n\nctx.fillStyle = ctx.createPattern(grain, 'repeat');\nctx.fillRect(0, 0, W, H);",
    pitfalls: [
      'clip() 只在 save() 和 restore() 之间生效，用完一定要恢复裁切区域。',
      '离屏 canvas 的 width / height 是位图像素，drawImage 时按逻辑尺寸绘制。',
      '颗粒纹理的透明度要调低，否则会盖住文字。'
    ]
  }
];

/* ==========================================================================
   DOM 与事件：步骤切换、面板联动、按钮、键盘
   ========================================================================== */
let currentStep = 0;

const $ = (sel) => document.querySelector(sel);
const stepButtons = Array.from(document.querySelectorAll('.step-btn'));
const stepList = $('.steps');
const canvasEmpty = $('#canvasEmpty');
const prevBtn = $('#prevBtn');
const nextBtn = $('#nextBtn');
const allBtn = $('#allBtn');
const resetBtn = $('#resetBtn');
const stepHint = $('#stepHint');
const stageBar = $('.stage-bar');
const infoStep = $('#infoStep');
const infoTitle = $('#infoTitle');
const infoDesc = $('#infoDesc');
const infoTags = $('#infoTags');
const infoCode = $('#infoCode');
const infoPitfalls = $('#infoPitfalls');

function goStep(step) {
  const target = Math.max(0, Math.min(7, Number(step) || 0));
  currentStep = target;

  // 清屏重绘
  renderScene(target);
  updatePanel(target);
  updateButtons();

  canvasEmpty.classList.toggle('is-hidden', target > 0);

  if (target === 0) {
    stepHint.textContent = '尚未开始 · 点击左侧步骤或按 → 开始';
    stageBar.classList.remove('is-live');
  } else {
    stepHint.textContent = '第 ' + target + ' / 7 步 · ' + STEPS[target].title;
    stageBar.classList.add('is-live');
  }
}

function updatePanel(step) {
  const data = STEPS[step];
  infoStep.textContent = String(step);
  infoTitle.textContent = data.title;
  infoDesc.textContent = data.desc;
  infoTags.innerHTML = data.tags.map(t => '<span class="tag">' + t + '</span>').join('');
  infoCode.textContent = data.code;
  infoPitfalls.innerHTML = data.pitfalls.map(p => '<li>' + p + '</li>').join('');
}

function updateButtons() {
  stepButtons.forEach(btn => {
    const n = Number(btn.dataset.step);
    btn.classList.toggle('is-active', n === currentStep);
    btn.classList.toggle('is-done', n < currentStep);
  });
  prevBtn.disabled = currentStep <= 1;
  nextBtn.disabled = currentStep >= 7;
  allBtn.disabled = currentStep >= 7;
}

// 点击步骤按钮：读步骤号 → 限制范围 → 清屏重绘 → 面板联动
stepButtons.forEach(btn => {
  btn.addEventListener('click', () => {
    goStep(Number(btn.dataset.step));
  });
});

prevBtn.addEventListener('click', () => goStep(currentStep - 1));
nextBtn.addEventListener('click', () => goStep(currentStep + 1));
allBtn.addEventListener('click', () => goStep(7));
resetBtn.addEventListener('click', () => goStep(0));

// 键盘方向键：← 上一步，→ 下一步
document.addEventListener('keydown', (e) => {
  const tag = (e.target && e.target.tagName || '').toLowerCase();
  if (tag === 'input' || tag === 'textarea' || (e.target && e.target.isContentEditable)) return;
  if (e.key === 'ArrowLeft') { e.preventDefault(); goStep(currentStep - 1); }
  if (e.key === 'ArrowRight') { e.preventDefault(); goStep(currentStep + 1); }
});

// 初始化：空白画布 + 初始提示
goStep(0);
