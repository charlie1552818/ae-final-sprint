import type { FormulaChip } from '../types';

export interface Teacher23Item {
  code: string;
  questionId: string;
  chapterId: 'ch2' | 'ch3' | 'ch4' | 'ch5' | 'ch6' | 'ch7';
  chapterLabel: string;
  archetype: string;
  methodSummary: string;
  examTip: string;
  diagramTargetId: string;
  formulas: FormulaChip[];
}

export const TEACHER_23_TARGET_ID = 'T23';

export const TEACHER_23_CHAPTERS: Array<{
  id: 'ch2' | 'ch3' | 'ch4' | 'ch5' | 'ch6' | 'ch7';
  label: string;
  firstIndex: number;
  count: number;
}> = [
  { id: 'ch2', label: '第 2 章 · 5 题', firstIndex: 0, count: 5 },
  { id: 'ch3', label: '第 3 章 · 3 题', firstIndex: 5, count: 3 },
  { id: 'ch4', label: '第 4 章 · 3 题', firstIndex: 8, count: 3 },
  { id: 'ch5', label: '第 5 章 · 5 题', firstIndex: 11, count: 5 },
  { id: 'ch6', label: '第 6 章 · 3 题', firstIndex: 16, count: 3 },
  { id: 'ch7', label: '第 7 章 · 4 题', firstIndex: 19, count: 4 },
];

export const TEACHER_23_ITEMS: Teacher23Item[] = [
  {
    code: '2-6',
    questionId: 'AE-TB-C02-Q16',
    chapterId: 'ch2',
    chapterLabel: '第 2 章 · 三极管与基本放大',
    archetype: '双极型三极管截止、放大与饱和三区定量判别',
    methodSummary:
      '按 $V_{\\mathrm{BB}}$ 分档判断：与导通压降 $U_{\\mathrm{BEQ}} = 0.7\\,\\mathrm{V}$ 比较判截止，再算 $I_{\\mathrm{B}}$ 并对比临界饱和电流 $I_{\\mathrm{BS}} = \\dfrac{V_{\\mathrm{CC}} - U_{\\mathrm{CES}}}{\\beta R_{\\mathrm{c}}}$ 判放大与饱和。',
    examTip:
      '算完 $I_{\\mathrm{C}} = \\beta I_{\\mathrm{B}}$ 后须验证 $u_{\\mathrm{CE}} = V_{\\mathrm{CC}} - I_{\\mathrm{C}} R_{\\mathrm{c}}$ 是否大于 $U_{\\mathrm{CES}}$，进入饱和区后输出电压直接钳位为 $U_{\\mathrm{CES}}$。',
    diagramTargetId: 'L25',
    formulas: [
      { label: '基极输入电流', latex: 'I_{\\mathrm{B}} = \\frac{V_{\\mathrm{BB}} - U_{\\mathrm{BEQ}}}{R_{\\mathrm{b}}}' },
      { label: '临界饱和电流', latex: 'I_{\\mathrm{BS}} = \\frac{V_{\\mathrm{CC}} - U_{\\mathrm{CES}}}{\\beta R_{\\mathrm{c}}}' },
      { label: '放大区输出', latex: 'u_{\\mathrm{O}} = V_{\\mathrm{CC}} - I_{\\mathrm{C}} R_{\\mathrm{c}}' },
    ],
  },
  {
    code: '2-7',
    questionId: 'AE-TB-C02-Q17',
    chapterId: 'ch2',
    chapterLabel: '第 2 章 · 三极管与基本放大',
    archetype: '固定偏置共射电路参数反求与增益设计',
    methodSummary:
      '由已知 $U_{\\mathrm{CEQ}}$ 逆推 $I_{\\mathrm{CQ}} = \\dfrac{V_{\\mathrm{CC}} - U_{\\mathrm{CEQ}}}{R_{\\mathrm{c}}}$、$I_{\\mathrm{BQ}} = I_{\\mathrm{CQ}}/\\beta$ 与 $R_{\\mathrm{b}}$；再用 $|A_u| = \\dfrac{\\beta (R_{\\mathrm{c}} \\parallel R_{\\mathrm{L}})}{r_{\\mathrm{be}}}$ 反求 $R_{\\mathrm{c}}$ 下限。',
    examTip:
      '调整 $R_{\\mathrm{c}}$ 后须同步复核静态工作点位置，确保集电极电阻压降低于 $V_{\\mathrm{CC}} - U_{\\mathrm{CES}}$ 以维持放大状态。',
    diagramTargetId: 'Q17',
    formulas: [
      { label: '静态反推', latex: 'I_{\\mathrm{CQ}} = \\frac{V_{\\mathrm{CC}} - U_{\\mathrm{CEQ}}}{R_{\\mathrm{c}}},\\; R_{\\mathrm{b}} = \\frac{V_{\\mathrm{CC}} - U_{\\mathrm{BEQ}}}{I_{\\mathrm{BQ}}}' },
      { label: '微变输入电阻', latex: 'r_{\\mathrm{be}} = r_{\\mathrm{bb}\'} + (1+\\beta)\\frac{26\\,\\mathrm{mV}}{I_{\\mathrm{EQ}}}' },
      { label: '共射电压增益', latex: '\\dot{A}_u = -\\frac{\\beta(R_{\\mathrm{c}} \\parallel R_{\\mathrm{L}})}{r_{\\mathrm{be}}}' },
    ],
  },
  {
    code: '2-8',
    questionId: 'AE-TB-C02-Q18',
    chapterId: 'ch2',
    chapterLabel: '第 2 章 · 三极管与基本放大',
    archetype: 'PNP 负电源锗管共射静态与微变等效计算',
    methodSummary:
      '锗管取 $|U_{\\mathrm{BEQ}}| = 0.2\\,\\mathrm{V}$，按 $-V_{\\mathrm{CC}}$ 负电源求 $I_{\\mathrm{BQ}}, I_{\\mathrm{CQ}}, U_{\\mathrm{CEQ}}$；小信号微变等效电路中 PNP 与 NPN 形式一致，照常计算 $r_{\\mathrm{be}}, \\dot{A}_u, R_{\\mathrm{i}}, R_{\\mathrm{o}}$。',
    examTip:
      '题干标明为锗管时务必取 $0.2\\,\\mathrm{V}$ 计算 $I_{\\mathrm{BQ}}$，书写 PNP 管的 $U_{\\mathrm{CEQ}}$ 须保留负号。',
    diagramTargetId: 'Q17',
    formulas: [
      { label: '锗管静态基流', latex: 'I_{\\mathrm{BQ}} = \\frac{V_{\\mathrm{CC}} - |U_{\\mathrm{BEQ}}|}{R_{\\mathrm{b}}},\\; |U_{\\mathrm{BEQ}}| = 0.2\\,\\mathrm{V}' },
      { label: '微变输入电阻', latex: 'r_{\\mathrm{be}} = r_{\\mathrm{bb}\'} + (1+\\beta)\\frac{26\\,\\mathrm{mV}}{I_{\\mathrm{EQ}}}' },
      { label: '共射动态指标', latex: '\\dot{A}_u = -\\frac{\\beta R\'_{\\mathrm{L}}}{r_{\\mathrm{be}}},\\; R_{\\mathrm{i}} = R_{\\mathrm{b}} \\parallel r_{\\mathrm{be}},\\; R_{\\mathrm{o}} = R_{\\mathrm{c}}' },
    ],
  },
  {
    code: '2-9',
    questionId: 'AE-TB-C02-Q19',
    chapterId: 'ch2',
    chapterLabel: '第 2 章 · 三极管与基本放大',
    archetype: '图解法交直流负载线、最大不失真幅值与失真调试',
    methodSummary:
      '直流负载线斜率为 $-1/R_{\\mathrm{c}}$，交流负载线过 $Q$ 点且斜率为 $-1/(R_{\\mathrm{c}} \\parallel R_{\\mathrm{L}})$；最大不失真峰值取 $\\min(U_{\\mathrm{CEQ}} - U_{\\mathrm{CES}},\\; I_{\\mathrm{CQ}} R\'_{\\mathrm{L}})$ 再除以 $\\sqrt{2}$ 得有效值 $U_{\\mathrm{om}}$。',
    examTip:
      'NPN 共射饱和失真削底部、截止失真削顶部；增大 $R_{\\mathrm{L}}$ 使交流负载线变缓且保持静态工作点 $Q$ 位置不变。',
    diagramTargetId: 'T05',
    formulas: [
      { label: '等效交流负载', latex: 'R\'_{\\mathrm{L}} = R_{\\mathrm{c}} \\parallel R_{\\mathrm{L}}' },
      { label: '最大不失真有效值', latex: 'U_{\\mathrm{om}} = \\frac{1}{\\sqrt{2}}\\min\\left(U_{\\mathrm{CEQ}} - U_{\\mathrm{CES}},\\; I_{\\mathrm{CQ}} R\'_{\\mathrm{L}}\\right)' },
    ],
  },
  {
    code: '2-10',
    questionId: 'AE-TB-C02-Q20',
    chapterId: 'ch2',
    chapterLabel: '第 2 章 · 三极管与基本放大',
    archetype: '两级放大耦合识别、基本组态判别与交流等效推导',
    methodSummary:
      '逐级判别阻容耦合与直接耦合及共射、共集、共基接法，画出交流等效电路，把后级输入电阻 $R_{\\mathrm{i2}}$ 作为前级负载计算 $\\dot{A}_u = \\dot{A}_{u1}\\dot{A}_{u2}$。',
    examTip:
      '第二级为共集射极输出器时，输出电阻 $R_{\\mathrm{o}}$ 须把第一级输出电阻 $R_{\\mathrm{o1}}$ 折算到射极回路并除以 $1 + \\beta_2$。',
    diagramTargetId: 'T07',
    formulas: [
      { label: '级联总增益', latex: '\\dot{A}_u = \\dot{A}_{u1} \\cdot \\dot{A}_{u2},\\; R\'_{\\mathrm{L1}} = R_{\\mathrm{c1}} \\parallel R_{\\mathrm{i2}}' },
      { label: '共集输出电阻', latex: 'R_{\\mathrm{o2}} = R_{\\mathrm{e2}} \\parallel \\frac{r_{\\mathrm{be2}} + R_{\\mathrm{o1}}}{1 + \\beta_2}' },
    ],
  },
  {
    code: '3-7',
    questionId: 'AE-TB-C03-Q25',
    chapterId: 'ch3',
    chapterLabel: '第 3 章 · 场效应管放大',
    archetype: 'N 沟道结型管自给偏压共源图解 Q 点与微变动态计算',
    methodSummary:
      '在转移特性曲线上作偏置直线 $u_{\\mathrm{GS}} = -i_{\\mathrm{D}} R_{\\mathrm{s}}$ 求交点得 $Q$ 点，再由斜率求跨导 $g_{\\mathrm{m}}$ 并计算 $\\dot{A}_u = -g_{\\mathrm{m}}(R_{\\mathrm{d}} \\parallel R_{\\mathrm{L}})$、$R_{\\mathrm{i}}$ 与 $R_{\\mathrm{o}}$。',
    examTip:
      '自给偏压仅适用于 $U_{\\mathrm{GSQ}}$ 与 $I_{\\mathrm{DQ}}$ 异号的结型管或耗尽型管，增强型绝缘栅管须采用分压式偏置建立导通沟道。',
    diagramTargetId: 'Q18',
    formulas: [
      { label: '自给偏压直线', latex: 'U_{\\mathrm{GSQ}} = -I_{\\mathrm{DQ}} R_{\\mathrm{s}}' },
      { label: '转移与跨导', latex: 'i_{\\mathrm{D}} = I_{\\mathrm{DSS}}\\left(1 - \\frac{u_{\\mathrm{GS}}}{U_{\\mathrm{GS(off)}}}\\right)^2,\\; g_{\\mathrm{m}} = -\\frac{2 I_{\\mathrm{DSS}}}{U_{\\mathrm{GS(off)}}}\\left(1 - \\frac{U_{\\mathrm{GSQ}}}{U_{\\mathrm{GS(off)}}}\\right)' },
      { label: '共源带载增益', latex: '\\dot{A}_u = -g_{\\mathrm{m}}(R_{\\mathrm{d}} \\parallel R_{\\mathrm{L}}),\\; R_{\\mathrm{o}} = R_{\\mathrm{d}}' },
    ],
  },
  {
    code: '3-10',
    questionId: 'AE-TB-C03-Q28',
    chapterId: 'ch3',
    chapterLabel: '第 3 章 · 场效应管放大',
    archetype: '分压偏置结型管二次方程求 Q 点去伪根与三电阻动态计算',
    methodSummary:
      '联立分压栅压方程 $U_{\\mathrm{GSQ}} = U_{\\mathrm{GQ}} - I_{\\mathrm{DQ}} R_{\\mathrm{s}}$ 与转移方程 $I_{\\mathrm{DQ}} = I_{\\mathrm{DSS}}(1 - U_{\\mathrm{GSQ}}/U_{\\mathrm{GS(off)}})^2$，保留满足 $U_{\\mathrm{GS(off)}} < U_{\\mathrm{GSQ}} < 0$ 的唯一合法根。',
    examTip:
      '三电阻分压偏置中，输入电阻为 $R_{\\mathrm{i}} = R_{\\mathrm{g3}} + R_{\\mathrm{g1}} \\parallel R_{\\mathrm{g2}}$，串入大电阻 $R_{\\mathrm{g3}}$ 专门用于维持高输入阻抗。',
    diagramTargetId: 'T06',
    formulas: [
      { label: '分压栅源方程', latex: 'U_{\\mathrm{GQ}} = \\frac{R_{\\mathrm{g2}}}{R_{\\mathrm{g1}}+R_{\\mathrm{g2}}}V_{\\mathrm{DD}},\\; U_{\\mathrm{GSQ}} = U_{\\mathrm{GQ}} - I_{\\mathrm{DQ}} R_{\\mathrm{s}}' },
      { label: '三电阻输入阻', latex: 'R_{\\mathrm{i}} = R_{\\mathrm{g3}} + (R_{\\mathrm{g1}} \\parallel R_{\\mathrm{g2}})' },
      { label: '共源电压增益', latex: '\\dot{A}_u = -g_{\\mathrm{m}}(R_{\\mathrm{d}} \\parallel R_{\\mathrm{L}})' },
    ],
  },
  {
    code: '3-12',
    questionId: 'AE-TB-C03-Q30',
    chapterId: 'ch3',
    chapterLabel: '第 3 章 · 场效应管放大',
    archetype: '分压偏置增强型 MOS 共漏极源极跟随器带载动态计算',
    methodSummary:
      '辨别器件为 N 沟道增强型 MOS 管、漏极交流接地且源极输出属于共漏组态，再套用 $\\dot{A}_u = \\dfrac{g_{\\mathrm{m}} R\'_{\\mathrm{L}}}{1 + g_{\\mathrm{m}} R\'_{\\mathrm{L}}}$、$R_{\\mathrm{i}} = R_{\\mathrm{g1}} \\parallel R_{\\mathrm{g2}}$ 与 $R_{\\mathrm{o}} = R_{\\mathrm{s}} \\parallel \\dfrac{1}{g_{\\mathrm{m}}}$。',
    examTip:
      '求共漏输出电阻 $R_{\\mathrm{o}}$ 时须将负载电阻 $R_{\\mathrm{L}}$ 断开，保留源极电阻 $R_{\\mathrm{s}}$ 与 $1/g_{\\mathrm{m}}$ 并联。',
    diagramTargetId: 'Q19',
    formulas: [
      { label: '共漏电压增益', latex: '\\dot{A}_u = \\frac{g_{\\mathrm{m}} R\'_{\\mathrm{L}}}{1 + g_{\\mathrm{m}} R\'_{\\mathrm{L}}},\\; R\'_{\\mathrm{L}} = R_{\\mathrm{s}} \\parallel R_{\\mathrm{L}}' },
      { label: '共漏输入输出阻', latex: 'R_{\\mathrm{i}} = R_{\\mathrm{g1}} \\parallel R_{\\mathrm{g2}},\\; R_{\\mathrm{o}} = R_{\\mathrm{s}} \\parallel \\frac{1}{g_{\\mathrm{m}}}' },
    ],
  },
  {
    code: '4-5',
    questionId: 'AE-TB-C04-Q12',
    chapterId: 'ch4',
    chapterLabel: '第 4 章 · 差分与集成运放',
    archetype: '含基极电阻双入双出长尾差分全指标求解',
    methodSummary:
      '静态时 $I_{\\mathrm{EQ}} \\approx \\dfrac{V_{\\mathrm{EE}} - U_{\\mathrm{BEQ}}}{2 R_{\\mathrm{e}} + R_{\\mathrm{b}}/(1+\\beta)}$；动态用差模半电路与共模半电路分别计算 $A_{ud}$、$A_{uc}$、$K_{\\mathrm{CMR}}$、$R_{\\mathrm{id}} = 2(R_{\\mathrm{b}} + r_{\\mathrm{be}})$ 与 $R_{\\mathrm{ic}}$。',
    examTip:
      '双端输出理想对称时 $A_{uc} = 0$、$K_{\\mathrm{CMR}} \\to \\infty$；单边共模输入电阻与双端并联共模输入电阻相差 2 倍，答题时须写清所求对象。',
    diagramTargetId: 'T08',
    formulas: [
      { label: '双端差模增益', latex: 'A_{ud} = -\\frac{\\beta(R_{\\mathrm{c}} \\parallel \\frac{R_{\\mathrm{L}}}{2})}{R_{\\mathrm{b}} + r_{\\mathrm{be}}}' },
      { label: '差模与共模输入阻', latex: 'R_{\\mathrm{id}} = 2(R_{\\mathrm{b}} + r_{\\mathrm{be}}),\\; R_{\\mathrm{ic1}} = R_{\\mathrm{b}} + r_{\\mathrm{be}} + 2(1+\\beta)R_{\\mathrm{e}}' },
    ],
  },
  {
    code: '4-7',
    questionId: 'AE-TB-C04-Q14',
    chapterId: 'ch4',
    chapterLabel: '第 4 章 · 差分与集成运放',
    archetype: '双入单出差分放大由增益、共模抑制比与输出幅值反推元件',
    methodSummary:
      '由单端输出 $|A_{ud}| = \\dfrac{\\beta R_{\\mathrm{c}}}{2 r_{\\mathrm{be}}}$ 反求 $R_{\\mathrm{c}}$，由 $K_{\\mathrm{CMR}}(\\mathrm{dB}) = 20\\lg\\left(1 + \\dfrac{2(1+\\beta)R_{\\mathrm{e}}}{r_{\\mathrm{be}}}\\right)$ 反求 $R_{\\mathrm{e}}$，再由 $U_{\\mathrm{OM}}$ 留足静态余量选定 $V_{\\mathrm{CC}}$。',
    examTip:
      '分贝换算 $60\\,\\mathrm{dB}$ 对应幅值比 $10^3 = 1000$，反求电源 $V_{\\mathrm{CC}}$ 时须同时满足正负两半周不失真条件。',
    diagramTargetId: 'T08',
    formulas: [
      { label: '单端差模增益', latex: '|A_{ud}| = \\frac{\\beta R_{\\mathrm{c}}}{2 r_{\\mathrm{be}}}' },
      { label: '单端共模抑制比', latex: 'K_{\\mathrm{CMR}} = \\left|\\frac{A_{ud}}{A_{uc}}\\right| \\approx 1 + \\frac{2(1+\\beta)R_{\\mathrm{e}}}{r_{\\mathrm{be}}}' },
    ],
  },
  {
    code: '4-9',
    questionId: 'AE-TB-C04-Q16',
    chapterId: 'ch4',
    chapterLabel: '第 4 章 · 差分与集成运放',
    archetype: '恒流源尾偏置 MOSFET 差分放大差模增益与输入电阻',
    methodSummary:
      '恒流源对差模半电路呈交流虚地，双入双出空载差模增益为 $A_{ud} = -g_{\\mathrm{m}} R_{\\mathrm{d}}$；两栅极直接浮空接输入信号源时理想差模输入电阻 $R_{\\mathrm{id}} \\to \\infty$。',
    examTip:
      '双端输出差模增益幅值等于单管共源增益 $g_{\\mathrm{m}} R_{\\mathrm{d}}$，单端输出才要除以 2。',
    diagramTargetId: 'T08',
    formulas: [
      { label: 'MOS 差分增益', latex: 'A_{ud} = -g_{\\mathrm{m}} R_{\\mathrm{d}}' },
      { label: '差分输入电阻', latex: 'R_{\\mathrm{id}} \\to \\infty' },
    ],
  },
  {
    code: '5-4',
    questionId: 'AE-TB-C05-Q11',
    chapterId: 'ch5',
    chapterLabel: '第 5 章 · 放大电路中的负反馈',
    archetype: '理想运放四电路深度负反馈电压放大倍数估算',
    methodSummary:
      '承接题 5-3 极性判别，仅对引入负反馈的线性区电路应用虚短 $u_+ = u_-$ 与虚断 $i_+ = i_- = 0$ 直接求 $\\dot{A}_{u\\mathrm{f}}$；正反馈电路工作在饱和非线性区，应按比较器饱和态处理。',
    examTip:
      '动笔计算前须逐图确认反馈极性，遇到直流负反馈交流开环或正反馈子图应明确写出开环放大或饱和结论。',
    diagramTargetId: 'T09',
    formulas: [
      { label: '深度负反馈核心', latex: 'A_f \\approx \\frac{1}{F}' },
      { label: '运放线性双依据', latex: 'u_+ = u_-,\\; i_+ = i_- = 0' },
    ],
  },
  {
    code: '5-5',
    questionId: 'AE-TB-C05-Q12',
    chapterId: 'ch5',
    chapterLabel: '第 5 章 · 放大电路中的负反馈',
    archetype: '集成运放六图正负反馈与四大组态系统判别',
    methodSummary:
      '统一执行四步法：找反馈元件分直交、用瞬时极性判正负、令 $u_{\\mathrm{o}} = 0$ 输出短路判电压或电流、看输入端同点并联或异端串联定串并。',
    examTip:
      '浮地负载串接在反馈回路中且短路负载后反馈电流仍在，属于电流反馈；双运放级联须从首级逐级追踪至末级再回送。',
    diagramTargetId: 'Q33',
    formulas: [
      { label: '输出取样判据', latex: 'u_{\\mathrm{o}} = 0 \\text{ 时 } x_{\\mathrm{f}} = 0 \\text{ 为电压反馈，} x_{\\mathrm{f}} \\ne 0 \\text{ 为电流反馈}' },
      { label: '输入比较判据', latex: 'u_{\\mathrm{id}} = u_{\\mathrm{i}} - u_{\\mathrm{f}} \\text{ 串联；} i_{\\mathrm{id}} = i_{\\mathrm{i}} - i_{\\mathrm{f}} \\text{ 并联}' },
    ],
  },
  {
    code: '5-7',
    questionId: 'AE-TB-C05-Q14',
    chapterId: 'ch5',
    chapterLabel: '第 5 章 · 放大电路中的负反馈',
    archetype: '四大基本组态深度负反馈电压放大倍数统一估算',
    methodSummary:
      '承接题 5-6 的电压并联、电压串联、电流并联、电流串联四图，分别用 $u_{\\mathrm{i}} \\approx u_{\\mathrm{f}}$ 或 $i_{\\mathrm{i}} \\approx i_{\\mathrm{f}}$ 列式，再换算成电压增益 $\\dot{A}_{u\\mathrm{f}}$。',
    examTip:
      '电压反馈表达式与负载 $R_{\\mathrm{L}}$ 无关，电流反馈表达式必含 $R_{\\mathrm{L}}$；求出数值后用瞬时极性复核正负号。',
    diagramTargetId: 'T09',
    formulas: [
      { label: '电压串联估算', latex: 'A_{u\\mathrm{f}} \\approx \\frac{1}{F_{uu}} = 1 + \\frac{R_{\\mathrm{f}}}{R_1}' },
      { label: '电压并联估算', latex: 'A_{r\\mathrm{f}} \\approx \\frac{1}{F_{iu}},\\; A_{u\\mathrm{sf}} = \\frac{A_{r\\mathrm{f}}}{R_{\\mathrm{s}}}' },
      { label: '电流串联与并联', latex: 'A_{u\\mathrm{f}} \\approx \\frac{\\pm R\'_{\\mathrm{L}}}{F_{ui}},\\; A_{u\\mathrm{sf}} \\approx \\frac{\\pm R\'_{\\mathrm{L}}}{F_{ii} R_{\\mathrm{s}}}' },
    ],
  },
  {
    code: '5-8',
    questionId: 'AE-TB-C05-Q15',
    chapterId: 'ch5',
    chapterLabel: '第 5 章 · 放大电路中的负反馈',
    archetype: '差分输入级配运放开关选极性、判组态与估算增益',
    methodSummary:
      '标出差分输入级同侧集电极反相、对侧集电极同相及后级运放极性，选择使净输入减小的开关触点构成负反馈，再判电压串联组态并算 $A_{u\\mathrm{f}} \\approx 1 + R_{\\mathrm{f}}/R_1$。',
    examTip:
      '差分级 $b_1(+)$ 使 $c_1(-)$、$c_2(+)$，若反馈回到 $b_2$ 则 $b_2$ 极性与 $b_1$ 同号才使 $u_{id} = u_{b1} - u_{b2}$ 减小。',
    diagramTargetId: 'T10',
    formulas: [
      { label: '净输入判负反馈', latex: 'u_{id} = u_{b1} - u_{b2}' },
      { label: '电压串联估算', latex: 'A_{u\\mathrm{f}} \\approx 1 + \\frac{R_{\\mathrm{f}}}{R_1}' },
    ],
  },
  {
    code: '5-9',
    questionId: 'AE-TB-C05-Q16',
    chapterId: 'ch5',
    chapterLabel: '第 5 章 · 放大电路中的负反馈',
    archetype: '四级直接耦合电路按性能指标补画负反馈连线',
    methodSummary:
      '按指标锁定组态：增 $R_{\\mathrm{i}}$ 选串联、稳 $I_{\\mathrm{o}}$ 选电流反馈、降 $R_{\\mathrm{o}}$ 改善容性负载失真选电压反馈；逐级标瞬时极性确定接点，分立级间必要时串隔直电容保护 $Q$ 点。',
    examTip:
      '改善负载电容 $C$ 引起的幅频与相频失真核心在于降低输出电阻 $R_{\\mathrm{of}}$，须引入电压负反馈。',
    diagramTargetId: 'Q34',
    formulas: [
      { label: '输入电阻改变', latex: 'R_{\\mathrm{if,串}} = (1+AF)R_{\\mathrm{i}},\\; R_{\\mathrm{if,并}} = \\frac{R_{\\mathrm{i}}}{1+AF}' },
      { label: '输出电阻改变', latex: 'R_{\\mathrm{of,电}} = \\frac{R_{\\mathrm{o}}}{1+AF},\\; R_{\\mathrm{of,流}} = (1+AF)R_{\\mathrm{o}}' },
    ],
  },
  {
    code: '6-7',
    questionId: 'AE-TB-C06-Q14',
    chapterId: 'ch6',
    chapterLabel: '第 6 章 · 信号运算与比较器',
    archetype: '两运放高输入阻抗仪用差分比例电路表达式推导',
    methodSummary:
      '两输入端均直连同相端，利用第一级同相比例输出 $u_{\\mathrm{O1}} = (1 + R_2/R_1)u_{\\mathrm{I1}}$ 代入第二级求和减法方程，整理得 $u_{\\mathrm{O}} = (1 + R_1/R_2)(u_{\\mathrm{I2}} - u_{\\mathrm{I1}})$。',
    examTip:
      '第二级同时接有 $u_{\\mathrm{I2}}$ 与 $u_{\\mathrm{O1}}$，直接对第二级反相端列节点电流方程即可准确推导出符号关系。',
    diagramTargetId: 'T11',
    formulas: [
      { label: '第一级同相比例', latex: 'u_{\\mathrm{O1}} = \\left(1 + \\frac{R_2}{R_1}\\right) u_{\\mathrm{I1}}' },
      { label: '两运放差分输出', latex: 'u_{\\mathrm{O}} = \\left(1 + \\frac{R_1}{R_2}\\right)(u_{\\mathrm{I2}} - u_{\\mathrm{I1}})' },
    ],
  },
  {
    code: '6-13',
    questionId: 'AE-TB-C06-Q20',
    chapterId: 'ch6',
    chapterLabel: '第 6 章 · 信号运算与比较器',
    archetype: '五运放综合电路虚短虚地辨析、模块识图与积分比较终值',
    methodSummary:
      '逐个判断运放反馈极性以区分线性区与非线性区，再区分反相端接地对应虚地、同相接入对应虚短；最后逐级代入算出积分终值并与限幅值比较。',
    examTip:
      '积分运算电路算出 $u_{\\mathrm{O4}}$ 数值后须核对是否达到电源限幅 $\\pm 15\\,\\mathrm{V}$，超出限幅则按饱和值钳位。',
    diagramTargetId: 'T11',
    formulas: [
      { label: '反相积分关系', latex: 'u_{\\mathrm{O}}(t) = -\\frac{1}{RC}\\int_0^t u_{\\mathrm{I}}(\\tau)\\,\\mathrm{d}\\tau + u_{\\mathrm{O}}(0)' },
      { label: '饱和限幅核对', latex: '|u_{\\mathrm{O}}| \\le U_{\\mathrm{OM}}' },
    ],
  },
  {
    code: '6-16',
    questionId: 'AE-TB-C06-Q23',
    chapterId: 'ch6',
    chapterLabel: '第 6 章 · 信号运算与比较器',
    archetype: '五类电压比较器传输特性全谱系求解',
    methodSummary:
      '统一按比较器三要素求解：稳压管或电源定高低电平 $U_{\\mathrm{OH}}/U_{\\mathrm{OL}}$，令 $u_+ = u_-$ 算单门限或双门限 $U_{T+}/U_{T-}$，代入极大正负输入定跃变方向。',
    examTip:
      '窗口比较器由两只单限比较器分别比对上下门限，答题时按二极管接法逐区间核对高低输出电平。',
    diagramTargetId: 'Q41',
    formulas: [
      { label: '阈值求解方程', latex: 'u_+ = u_-,\\; i_+ = i_- = 0' },
      { label: '回差电压宽度', latex: '\\Delta U = |U_{T+} - U_{T-}|' },
    ],
  },
  {
    code: '7-4',
    questionId: 'AE-TB-C07-Q10',
    chapterId: 'ch7',
    chapterLabel: '第 7 章 · 波形发生与信号转换',
    archetype: '多级放大与文氏网络连线构成 RC 桥式正弦波振荡电路',
    methodSummary:
      '用瞬时极性判别复合放大器的同相输入端与反相输入端，再将 $RC$ 串并联选频网络接在输出端与同相端构成正反馈，将稳幅电阻接在输出端与反相端构成负反馈。',
    examTip:
      '文氏网络在 $f_0 = \\dfrac{1}{2\\pi RC}$ 处相移为 $0^\\circ$、反馈系数为 $1/3$，放大器须接成同相放大且增益略大于 3。',
    diagramTargetId: 'Q35',
    formulas: [
      { label: '文氏桥振荡频率', latex: 'f_0 = \\frac{1}{2\\pi RC}' },
      { label: '起振幅度条件', latex: 'A_{u\\mathrm{f}} = 1 + \\frac{R_{\\mathrm{f}}}{R_1} > 3' },
    ],
  },
  {
    code: '7-6',
    questionId: 'AE-TB-C07-Q12',
    chapterId: 'ch7',
    chapterLabel: '第 7 章 · 波形发生与信号转换',
    archetype: '可调频 RC 桥式振荡电路起振电位器下限与频率范围计算',
    methodSummary:
      '由起振幅值条件 $1 + \\dfrac{R_{\\mathrm{f}} + R\'_{\\mathrm{w}}}{R} > 3$ 解出 $R\'_{\\mathrm{w}}$ 下限值；将同轴双联可变电阻 $R_2$ 两端极值阻值代入 $f_0 = \\dfrac{1}{2\\pi R_{\\mathrm{eq}} C}$ 求出最小与最大频率。',
    examTip:
      '算频率范围时须计入与双联电位器串联的固定限流电阻，最小总阻值对应最高频率、最大总阻值对应最低频率。',
    diagramTargetId: 'Q39',
    formulas: [
      { label: '调频范围公式', latex: 'f_{0\\min} = \\frac{1}{2\\pi R_{\\max} C},\\; f_{0\\max} = \\frac{1}{2\\pi R_{\\min} C}' },
      { label: '起振阻值下限', latex: 'R_{\\mathrm{f}} + R\'_{\\mathrm{w}} > 2 R' },
    ],
  },
  {
    code: '7-10',
    questionId: 'AE-TB-C07-Q16',
    chapterId: 'ch7',
    chapterLabel: '第 7 章 · 波形发生与信号转换',
    archetype: '反相积分器级联滞回比较器波形绘制与翻转时刻计算',
    methodSummary:
      '识别前级为反相积分器、后级为反相滞回比较器；由滞回比较器初始输出算出触发门限 $U_{T-}$，再用 $u_{\\mathrm{O1}}(t) = -\\dfrac{1}{RC}\\int_0^t u_{\\mathrm{I}}\\,\\mathrm{d}t$ 解出到达门限的跳变时刻 $t_1$。',
    examTip:
      '该电路为开环单次定时翻转，跳变后积分器继续单调斜坡积分直至运放负向饱和并保持恒定输出。',
    diagramTargetId: 'Q42',
    formulas: [
      { label: '反相积分斜率', latex: 'u_{\\mathrm{O1}}(t) = -\\frac{U_{\\mathrm{I}}}{RC} t' },
      { label: '滞回触发门限', latex: 'U_{T-} = -\\frac{R_1}{R_1 + R_2} U_Z' },
    ],
  },
  {
    code: '7-13',
    questionId: 'AE-TB-C07-Q19',
    chapterId: 'ch7',
    chapterLabel: '第 7 章 · 波形发生与信号转换',
    archetype: '方波三角波发生器级联比较器构成脉宽调制占空比推导与故障分析',
    methodSummary:
      '求出方波与三角波发生器的三角波峰峰值 $\\pm U_m$，再将三角波与直流控制电压 $u_{\\mathrm{I}}$ 送入第三级比较器，利用线性斜坡相似三角形直接写出占空比 $D$ 与 $u_{\\mathrm{I}}$ 的线性关系。',
    examTip:
      '故障分析子问须分别从积分电容断路或短路、比较器失反馈、稳压管或电阻开路给出三条独立且能使 $u_{\\mathrm{O2}}$ 恒定为 $+12\\,\\mathrm{V}$ 的路径。',
    diagramTargetId: 'T12',
    formulas: [
      { label: '三角波峰值与周期', latex: 'U_m = \\frac{R_1}{R_2} U_Z,\\; T = 4 R_3 C \\frac{R_1}{R_2}' },
      { label: '脉宽调制占空比', latex: 'D = \\frac{T_1}{T} = \\frac{U_m + u_{\\mathrm{I}}}{2 U_m}' },
    ],
  },
];
