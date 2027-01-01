import type { FormulaChip, OutlineTarget, PracticeQuestion } from '../types';

export type DiagramPlateId =
  | 'pn_ui'
  | 'pn_cap'
  | 'diode_regions'
  | 'diode_dc_models'
  | 'diode_rd'
  | 'diode_clip_rect'
  | 'zener_circuit'
  | 'bjt_ccs_amplify'
  | 'bjt_out_regions'
  | 'bjt_three_configs'
  | 'bjt_dc_qpoint'
  | 'bjt_h_param'
  | 'bjt_distortion'
  | 'bjt_three_region_bias'
  | 'fet_three_types'
  | 'fet_ac_model'
  | 'two_stage_cascade'
  | 'coupling_compare'
  | 'opamp_modes'
  | 'diff_amp_full'
  | 'fb_block_net'
  | 'fb_polarity_topo'
  | 'fb_ri_ro'
  | 'fb_four_circuits'
  | 'fb_multistage'
  | 'opamp_ops_suite'
  | 'wien_bridge'
  | 'comparator_hyst'
  | 'wave_gen_cascade';

export interface QuantitySymbolItem {
  symbol: string;
  meaning: string;
}

export interface FormulaDiagramSpec {
  plateId: DiagramPlateId;
  title: string;
  caption: string;
  quantities: QuantitySymbolItem[];
}

export const TARGET_DIAGRAM_MAP: Record<string, FormulaDiagramSpec> = {
  Q01: {
    plateId: 'pn_ui',
    title: 'PN 结端口电压电流参考方向与指数伏安曲线',
    caption: '左图标出外加电压与正反向电流参考方向，右图对应肖克莱方程的正偏指数段与反偏饱和段',
    quantities: [
      { symbol: '$u_D = u_P - u_N$', meaning: 'P 区相对 N 区的端口电压，正偏时 $u_D > 0$' },
      { symbol: '$i_D$', meaning: '自 P 区流向 N 区的端电流，随 $u_D$ 呈指数增长' },
      { symbol: '$I_S$', meaning: '反向饱和电流，反偏时曲线在负半轴趋近 $-I_S$' },
      { symbol: '$U_T \\approx 26\\,\\mathrm{mV}$', meaning: '常温温度电压当量，决定正向指数曲线陡峭程度' },
    ],
  },
  Q02: {
    plateId: 'pn_ui',
    title: 'PN 结单向导通性与正反偏条件图示',
    caption: '正偏压降超过死区 $U_{\\mathrm{on}}$ 后电流急剧上升，反偏未击穿前仅流过极微弱的 $I_S$',
    quantities: [
      { symbol: '$u_P,\\,u_N$', meaning: 'P 端阳极与 N 端阴极电位，$u_P > u_N$ 为正偏' },
      { symbol: '$U_{\\mathrm{on}}$', meaning: '开启电压，硅管约 $0.5\\,\\mathrm{V}$，锗管约 $0.1\\,\\mathrm{V}$' },
      { symbol: '$I_{\\mathrm{forward}}$', meaning: '正偏导通电流，远大于反向饱和电流 $I_S$' },
      { symbol: '$-U_{(\\mathrm{BR})}$', meaning: '反向击穿电压下限，反偏工作须保持 $u_D > -U_{(\\mathrm{BR})}$' },
    ],
  },
  Q03: {
    plateId: 'pn_cap',
    title: 'PN 结势垒电容 $C_b$ 与扩散电容 $C_d$ 高频等效图',
    caption: '空间电荷区对应势垒电容，少子非平衡注入对应扩散电容，高频下总容抗 $X_C$ 下降形成交流旁路',
    quantities: [
      { symbol: '$C_b$', meaning: '势垒电容，源于耗尽层电荷随反偏电压的变化，反偏时占主导' },
      { symbol: '$C_d$', meaning: '扩散电容，源于正偏少子注入电荷存储，正偏大电流时占主导' },
      { symbol: '$C_j = C_b + C_d$', meaning: '并联在 PN 结两端的总结电容' },
      { symbol: '$X_C = \\frac{1}{2\\pi f C_j}$', meaning: '信号频率 $f$ 升高时容抗急剧减小，削弱单向导电性' },
    ],
  },
  Q04: {
    plateId: 'diode_regions',
    title: '实际二极管伏安特性四分区与安全边界图',
    caption: '完整标出反向击穿、截止、正向导通与正向烧毁四个工作区及极限参数边界',
    quantities: [
      { symbol: '$U_{\\mathrm{on}}$', meaning: '正向死区电压，右侧进入正向导通区' },
      { symbol: '$I_F$', meaning: '最大整流电流上限，超过后进入右侧红色正向烧毁区' },
      { symbol: '$U_R \\approx \\frac{1}{2}U_{(\\mathrm{BR})}$', meaning: '最高反向工作电压，工程取击穿电压的一半保证裕量' },
      { symbol: '$-U_{(\\mathrm{BR})}$', meaning: '反向击穿临界点，左侧电流骤增导致反向击穿' },
    ],
  },
  Q05: {
    plateId: 'diode_regions',
    title: '二极管四个工作区边界电压与电流条件对照',
    caption: '结合四区伏安曲线直接读取各区电压电流不等式与功耗极限 $P_{DM}$',
    quantities: [
      { symbol: '$-U_{(\\mathrm{BR})} < u_D < U_{\\mathrm{on}}$', meaning: '图中浅色截止区间，$i_D \\approx 0$' },
      { symbol: '$u_D \\ge U_{\\mathrm{on}},\\; I_D \\le I_F$', meaning: '正向导通安全段，硅管压降约 $0.7\\,\\mathrm{V}$' },
      { symbol: '$u_D \\le -U_{(\\mathrm{BR})}$', meaning: '左端反向击穿段，普通二极管须避开' },
      { symbol: '$I_D > I_F \\text{ 或 } P_D > P_{DM}$', meaning: '过流或过热边界，触发正向烧毁' },
    ],
  },
  Q06: {
    plateId: 'diode_dc_models',
    title: '二极管三种直流等效模型与分段折线对比图',
    caption: '自左向右依次为理想开关模型、恒压降模型与折线模型，下方对应各自 $u_D$-$i_D$ 近似直线',
    quantities: [
      { symbol: '$u_D = 0$', meaning: '理想模型导通支路等效短路，适用于电源远大于 $0.7\\,\\mathrm{V}$' },
      { symbol: '$U_{\\mathrm{on}} \\approx 0.7\\,\\mathrm{V}$', meaning: '恒压降模型导通支路等效电压源，考试默认常用精度' },
      { symbol: '$r_D$', meaning: '折线模型串联斜率电阻，反映导通后电压随电流的微小抬升' },
      { symbol: '$i_D$', meaning: '检验假设导通是否成立的支路正向电流，须满足 $i_D > 0$' },
    ],
  },
  Q07: {
    plateId: 'diode_rd',
    title: '静态直流电阻 $r_D$ 与交流动态电阻 $r_d$ 几何切线对比',
    caption: '过原点连线斜率倒数为静态电阻 $r_D$，$Q$ 点切线斜率倒数为微变动态电阻 $r_d$',
    quantities: [
      { symbol: '$Q(U_{DQ}, I_{DQ})$', meaning: '直流通路确定的静态工作点坐标' },
      { symbol: '$r_d = \\left.\\frac{\\Delta u_D}{\\Delta i_D}\\right|_Q$', meaning: '$Q$ 点切线斜率的倒数，与 $I_{DQ}$ 成反比' },
      { symbol: '$r_D = \\frac{U_{DQ}}{I_{DQ}}$', meaning: '原点至 $Q$ 点割线斜率的倒数，曲线上弯故恒有 $r_d < r_D$' },
      { symbol: '$\\Delta u_D,\\,\\Delta i_D$', meaning: '叠加在 $Q$ 点附近的交流微变电压与微变电流' },
    ],
  },
  T01: {
    plateId: 'diode_clip_rect',
    title: '二极管双向限幅、半波整流电路与输出波形对应图',
    caption: '左图标出阳极 $A$ 与阴极 $K$ 开路判定电压 $u_{AK}$，右图给出正弦输入被截顶与半波整流波形',
    quantities: [
      { symbol: '$u_{AK} = u_A - u_K$', meaning: '将二极管开路后求出的阳极对阴极电位差，用于判定通断' },
      { symbol: '$u_i,\\,u_o$', meaning: '左侧输入电压与右侧限幅或整流后的输出电压波形' },
      { symbol: '$U_H,\\,U_L$', meaning: '双向限幅电路的上、下钳位电平边界' },
      { symbol: '$U_{\\mathrm{on}}$', meaning: '恒压降模型下的正向管压降，使半波整流峰值降低 $U_{\\mathrm{on}}$' },
    ],
  },
  Q08: {
    plateId: 'zener_circuit',
    title: '稳压管伏安特性分区与稳压工作段标注图',
    caption: '稳压管正常稳压工作在反向击穿区的陡直段，电压几乎恒定在 $U_Z$，斜率对应动态电阻 $r_z$',
    quantities: [
      { symbol: '$U_Z$', meaning: '稳定电压，对应反向击穿陡直段横坐标' },
      { symbol: '$I_{Z\\min},\\,I_{Z\\max}$', meaning: '维持反向击穿稳压的下限电流与受功耗限制的上限电流' },
      { symbol: '$P_{ZM}$', meaning: '稳压管最大允许耗散功率，决定 $I_{Z\\max} = P_{ZM} / U_Z$' },
      { symbol: '$r_z = \\frac{\\Delta U_Z}{\\Delta I_Z}$', meaning: '陡直击穿段的小信号动态电阻，越小稳压性能越好' },
    ],
  },
  Q09: {
    plateId: 'zener_circuit',
    title: '稳压管反向击穿稳压区与输出稳压节点图',
    caption: '阴极接高电位、阳极接地实现反偏，流过稳压管的电流落在安全区间时输出稳定在 $U_O = U_Z$',
    quantities: [
      { symbol: '$D_Z$', meaning: '反向并联在负载两端的稳压二极管' },
      { symbol: '$I_Z$', meaning: '由阴极流向阳极的反向稳压电流，须满足 $I_{Z\\min} \\le I_Z \\le I_{Z\\max}$' },
      { symbol: '$U_O$', meaning: '并联负载两端输出直流电压，稳压时等于 $U_Z$' },
      { symbol: '$P_{ZM}$', meaning: '限制稳压管不过热烧毁的功率上限' },
    ],
  },
  Q10: {
    plateId: 'zener_circuit',
    title: '并联稳压电路状态判定节点电流与分压图',
    caption: '按假定击穿算出 $I_R$ 与 $I_L$，再由 $I_Z = I_R - I_L$ 检验击穿、截止或过流烧毁三种实际状态',
    quantities: [
      { symbol: '$U_I$', meaning: '左侧直流输入电压源' },
      { symbol: '$R,\\,I_R$', meaning: '串联限流电阻及其电流 $I_R = (U_I - U_Z) / R$' },
      { symbol: '$R_L,\\,I_L$', meaning: '并联负载电阻及其电流 $I_L = U_Z / R_L$' },
      { symbol: '$I_Z = I_R - I_L$', meaning: '节点基尔霍夫电流定律决定的稳压管支路电流，小于 $I_{Z\\min}$ 时截止分压' },
    ],
  },
  T02: {
    plateId: 'zener_circuit',
    title: '限流电阻 $R$ 上下限设计极限工况电路图',
    caption: '最易截止工况 $U_{I\\min}, R_{L\\min}$ 锁定 $R_{\\max}$，最易过流工况 $U_{I\\max}, R_{L\\max}$ 锁定 $R_{\\min}$',
    quantities: [
      { symbol: '$U_{I\\min},\\,U_{I\\max}$', meaning: '输入电压波动的最低值与最高值' },
      { symbol: '$I_{L\\min},\\,I_{L\\max}$', meaning: '负载电阻最大时对应 $I_{L\\min}$，负载最重时对应 $I_{L\\max}$' },
      { symbol: '$R$', meaning: '串联限流电阻，既承担压差 $U_I - U_Z$ 又保护稳压管' },
      { symbol: '$I_{Z\\min},\\,I_{Z\\max}$', meaning: '决定限流电阻取值窗口的两个临界支路电流' },
    ],
  },
  Q11: {
    plateId: 'bjt_ccs_amplify',
    title: '双极型三极管放大区电流控制电流源等效模型图',
    caption: '基极小电流 $i_B$ 控制集电极大电流 $i_C = \\beta i_B$，发射极汇聚两支路总电流 $i_E$',
    quantities: [
      { symbol: '$i_B$', meaning: '输入端基极控制电流' },
      { symbol: '$i_C = \\beta i_B$', meaning: '集电极受控电流源输出，$\\beta$ 为共射电流放大系数' },
      { symbol: '$i_E = (1 + \\beta)i_B$', meaning: '发射极流出总电流，满足 $i_E = i_B + i_C$' },
      { symbol: '$I_{CEO}$', meaning: '基极开路时的集射穿透漏电流，受温度影响显著' },
    ],
  },
  Q12: {
    plateId: 'bjt_ccs_amplify',
    title: '共射放大电路 $u_i$ 到 $u_o$ 逐级信号变换路径图',
    caption: '小信号 $u_i$ 叠加在 $U_{BEQ}$ 上引起 $i_b$ 变化，经 $\\beta$ 倍电流放大与 $R_C$ 压降反相输出 $u_o$',
    quantities: [
      { symbol: '$u_{BE} = U_{BEQ} + u_{be}$', meaning: '发射结静态偏置叠加交流输入电压' },
      { symbol: '$i_b,\\,i_c = \\beta i_b$', meaning: '基极交流变化量触发集电极放大 $\\beta$ 倍的交流电流' },
      { symbol: '$u_{CE} = V_{CC} - i_C R_C$', meaning: '集电极电阻压降导致集射电压与 $i_C$ 反相变化' },
      { symbol: '$u_o = -i_c(R_C \\parallel R_L)$', meaning: '经输出耦合电容隔直后在负载上得到的反相交流电压' },
    ],
  },
  Q13: {
    plateId: 'bjt_out_regions',
    title: '双极型三极管输出特性曲线四区分布与安全工作区图',
    caption: '左侧竖直窄带为饱和区，底部为截止区，中部近似水平族线为放大区，虚线包络为最大安全极限',
    quantities: [
      { symbol: '$i_C,\\,u_{CE}$', meaning: '纵轴为集电极电流，横轴为集射极电压' },
      { symbol: '$U_{CES}$', meaning: '临界饱和压降，硅管约 $0.3\\,\\mathrm{V}$，左侧为饱和区' },
      { symbol: '$I_{CM},\\,U_{(\\mathrm{BR})CEO}$', meaning: '集电极最大允许电流与集射击穿电压极限线' },
      { symbol: '$P_{CM}$', meaning: '双曲线 $i_C u_{CE} = P_{CM}$ 标示最大集电极耗散功率边界' },
    ],
  },
  Q14: {
    plateId: 'bjt_out_regions',
    title: 'NPN 与 PNP 放大区正反偏置电位阶梯对照图',
    caption: '发射结正偏且集电结反偏是放大区唯一判据，NPN 与 PNP 电极电位高低次序正好相反',
    quantities: [
      { symbol: '$u_C > u_B > u_E$', meaning: 'NPN 管放大区三极电位由高到低顺序' },
      { symbol: '$u_E > u_B > u_C$', meaning: 'PNP 管放大区三极电位由高到低顺序' },
      { symbol: '$u_{BE} \\ge U_{\\mathrm{on}}$', meaning: '发射结正偏导通的必要条件，PNP 对应 $u_{EB} \\ge U_{\\mathrm{on}}$' },
      { symbol: '$|u_{CE}| > |U_{CES}|$', meaning: '保证集电结反偏、远离饱和区的管压降余量' },
    ],
  },
  Q15: {
    plateId: 'bjt_out_regions',
    title: 'NPN 与 PNP 三极电位关系与三区速判图',
    caption: '比较 $u_B$ 与 $u_E$ 判发射结，比较 $u_B$ 与 $u_C$ 判集电结，饱和时基极电位处于最高端或最低端',
    quantities: [
      { symbol: '$u_B,\\,u_C,\\,u_E$', meaning: '双极型三极管基极、集电极、发射极对地静态电位' },
      { symbol: 'NPN 饱和', meaning: '$u_B > u_E$ 且 $u_B > u_C$，两结同时正偏' },
      { symbol: 'PNP 饱和', meaning: '$u_E > u_B$ 且 $u_C > u_B$，基极电位最低' },
      { symbol: '截止特征', meaning: '发射结反偏或零偏，$i_B \\approx 0$ 且 $i_C \\approx 0$' },
    ],
  },
  Q16: {
    plateId: 'bjt_out_regions',
    title: '硅管与锗管发射结导通压降 $U_{BE}$ 差异对照图',
    caption: '通过测得 $|U_{BE}|$ 为 $0.7\\,\\mathrm{V}$ 还是 $0.2\\,\\mathrm{V}$ 可直接区分硅管与锗管并判定极性',
    quantities: [
      { symbol: '$|U_{BE}| \\approx 0.7\\,\\mathrm{V}$', meaning: '硅管导通典型压降，死区电压约 $0.5\\,\\mathrm{V}$' },
      { symbol: '$|U_{BE}| \\approx 0.2\\,\\mathrm{V}$', meaning: '锗管导通典型压降，死区电压约 $0.1\\,\\mathrm{V}$' },
      { symbol: '$u_B - u_E$ 符号', meaning: '正值为 NPN 管，负值为 PNP 管' },
      { symbol: '$-(2\\text{--}2.5)\\,\\mathrm{mV}/^\\circ\\mathrm{C}$', meaning: '温度每升高 $1^\\circ\\mathrm{C}$ 时 $|U_{BE}|$ 的负温度漂移系数' },
    ],
  },
  T03: {
    plateId: 'bjt_three_configs',
    title: '共射极、共集电极与共基极三种基本组态端口对照图',
    caption: '看输入端与输出端各接哪一极，剩余交流接地电极即为公共端，直接对应三组动态指标公式',
    quantities: [
      { symbol: '共射极', meaning: '基极输入、集电极输出，$\\dot{A}_u$ 反相且幅值大，$R_L\' = R_c \\parallel R_L$' },
      { symbol: '共集电极', meaning: '基极输入、发射极输出，$\\dot{A}_u \\approx +1$，$R_i$ 高而 $R_o$ 极低' },
      { symbol: '共基极', meaning: '发射极输入、集电极输出，$\\dot{A}_u$ 同相，$R_i$ 极低而高频响应好' },
      { symbol: '$R_e$', meaning: '共射无旁路电容时串入发射极，使输入电阻增大 $(1+\\beta)R_e$' },
    ],
  },
  T04: {
    plateId: 'bjt_dc_qpoint',
    title: '分压式射极稳定偏置直流通路与 $Q$ 点物理量图',
    caption: '电容开路得到直流通路，逐节点标出 $U_{BQ}, I_{BQ}, I_{EQ}, I_{CQ}, U_{CEQ}$ 及临界饱和电流 $I_{CS}$',
    quantities: [
      { symbol: '$R_{b1},\\,R_{b2},\\,U_{BQ}$', meaning: '基极分压电阻网及其确定的基极静态电位' },
      { symbol: '$R_e,\\,I_{EQ}$', meaning: '射极稳定电阻与发射极静态电流 $I_{EQ}=(U_{BQ}-U_{BEQ})/R_e$' },
      { symbol: '$R_c,\\,U_{CEQ}$', meaning: '集电极电阻与集射静态压降，须落在 $(U_{CES}, V_{CC})$ 内' },
      { symbol: '$I_{CS}$', meaning: '直流负载线与饱和边界交点对应的临界饱和集电极电流' },
    ],
  },
  Q17: {
    plateId: 'bjt_h_param',
    title: '含信号源内阻与负载的双极型三极管 H 参数微变等效电路图',
    caption: '直流电源与大电容交流短路，明确标出信号源分压端口 $R_i$、受控源 $\\beta \\dot{I}_b$ 与输出端口 $R_o$',
    quantities: [
      { symbol: '$r_{be}$', meaning: '基射间小信号等效电阻，由 $r_{bb\'}$ 与 $(1+\\beta)\\frac{26\\,\\mathrm{mV}}{I_{EQ}}$ 组成' },
      { symbol: '$\\dot{I}_b,\\,\\beta \\dot{I}_b$', meaning: '输入支路交流基极电流与输出回路受控电流源' },
      { symbol: '$R_i,\\,R_s$', meaning: '放大电路输入电阻与信号源内阻，决定前端分压比 $\\frac{R_i}{R_s+R_i}$' },
      { symbol: '$R_o,\\,R_L$', meaning: '输出电阻与负载电阻，决定带载分压比 $\\frac{R_L}{R_o+R_L}$' },
    ],
  },
  T05: {
    plateId: 'bjt_distortion',
    title: '直流/交流负载线与饱和失真、截止失真波形对照图',
    caption: '交流负载线更陡且过 $Q$ 点，$Q$ 偏高触及 $U_{CES}$ 造成 $u_o$ 削底，$Q$ 偏低触及 $i_C=0$ 造成 $u_o$ 削顶',
    quantities: [
      { symbol: '$Q(U_{CEQ}, I_{CQ})$', meaning: '直交流两条负载线的唯一交点，决定双向最大不失真摆幅' },
      { symbol: '$U_{CEQ} - U_{CES}$', meaning: '向左触及饱和边界的最大负半周摆幅，对应饱和失真裕量' },
      { symbol: '$I_{CQ} R_L\'$', meaning: '向右沿交流负载线触及截止轴的最大正半周摆幅，对应截止失真裕量' },
      { symbol: '$U_{om}$', meaning: '上述两裕量中的较小值，即最大不失真输出电压峰值' },
    ],
  },
  T06: {
    plateId: 'fet_three_types',
    title: '结型、增强型与耗尽型场效应管符号及恒流区偏置图',
    caption: '增强型绝缘栅场效应管沟道为三段独立虚线，结合共源、共漏组态直接对应恒流区电压条件与动态增益',
    quantities: [
      { symbol: '$U_{GS(\\mathrm{off})},\\,U_{GS(\\mathrm{th})}$', meaning: '结型与耗尽型管夹断电压，以及增强型管开启电压' },
      { symbol: '$u_{DS} \\ge u_{GS} - U_{GS(\\mathrm{th})}$', meaning: '恒流放大区边界条件，漏端预夹断线右侧工作' },
      { symbol: '$R_d,\\,R_s,\\,R_L$', meaning: '漏极电阻、源极电阻与交流负载电阻' },
      { symbol: '$g_m$', meaning: '低频跨导，表示栅源电压对漏极电流的控制灵敏度' },
    ],
  },
  Q18: {
    plateId: 'fet_three_types',
    title: '场效应管转移特性平方律曲线与分压自偏置直流回路图',
    caption: '转移特性抛物线与偏置直线交点锁定合法工作点 $Q(U_{GSQ}, I_{DQ})$，虚线分支伪根须舍去',
    quantities: [
      { symbol: '$I_{DSS},\\,I_{DO}$', meaning: '结型与耗尽型管在 $u_{GS}=0$ 时的饱和漏电流，或增强型管标定电流' },
      { symbol: '$U_{GSQ}$', meaning: '由栅极分压与源极电阻压降决定的静态栅源电压' },
      { symbol: '$I_{DQ}$', meaning: '联立转移方程与直流回路求得的静态漏极电流' },
      { symbol: '$U_{DSQ}$', meaning: '静态漏源压降 $V_{DD} - I_{DQ}(R_d + R_s)$，须校验处于恒流区' },
    ],
  },
  Q19: {
    plateId: 'fet_ac_model',
    title: '场效应管微变等效模型与带载交流通路图',
    caption: '栅源端口开路电阻趋于无穷，漏源间等效受控电流源 $g_m \\dot{U}_{gs}$，并联 $R_L$ 得到带载等效电阻',
    quantities: [
      { symbol: '$\\dot{U}_{gs}$', meaning: '加在栅极与源极之间的交流控制电压' },
      { symbol: '$g_m \\dot{U}_{gs}$', meaning: '由漏极流向源极的交流受控电流源 $\\dot{I}_d$' },
      { symbol: '$R_d\' = R_d \\parallel R_L$', meaning: '共源放大带载时的漏极交流总等效负载' },
      { symbol: '$R_s\' = R_s \\parallel R_L$', meaning: '共漏跟随器带载时的源极交流总等效负载' },
    ],
  },
  Q20: {
    plateId: 'fet_ac_model',
    title: '带载前后输出端口分压与电压增益 $A_u$ 变化图',
    caption: '空载电压源 $A_{u0}\\dot{U}_i$ 串联输出电阻 $R_o$ 驱动负载 $R_L$，接上 $R_L$ 后增益按分压比下降',
    quantities: [
      { symbol: '$A_{u0}$', meaning: '负载开路 $R_L \\to \\infty$ 时的空载电压放大倍数' },
      { symbol: '$R_o$', meaning: '输出端口戴维南等效内阻，共源为 $R_d$，共漏为 $R_s \\parallel (1/g_m)$' },
      { symbol: '$R_L$', meaning: '外接负载电阻，阻值越小则负载效应越明显、$|A_u|$ 下降越多' },
      { symbol: '$A_u = \\frac{R_L}{R_o+R_L}A_{u0}$', meaning: '适用于一切放大电路的通用带载增益衰减关系' },
    ],
  },
  T07: {
    plateId: 'two_stage_cascade',
    title: '两级放大电路级联接口与级间等效负载图',
    caption: '后级输入电阻 $R_{i2}$ 并入前级集电极或漏极充当交流负载，前级输出电阻 $R_{o1}$ 充当后级信号源内阻',
    quantities: [
      { symbol: '$R_{i1},\\,R_{i2}$', meaning: '第一级与第二级输入电阻，整机 $R_i = R_{i1}$' },
      { symbol: '$R_{L1}\' = R_{c1} \\parallel R_{i2}$', meaning: '第一级实际交流负载，计算 $\\dot{A}_{u1}$ 时必须计入 $R_{i2}$' },
      { symbol: '$R_{o1},\\,R_{o2}$', meaning: '当第二级为共集时，计算 $R_{o2}$ 须将 $R_{o1}$ 代入公式中 $R_s\'$' },
      { symbol: '$\\dot{A}_u = \\dot{A}_{u1} \\cdot \\dot{A}_{u2}$', meaning: '计入级间负载影响后的两级总电压放大倍数' },
    ],
  },
  Q21: {
    plateId: 'coupling_compare',
    title: '阻容耦合与直接耦合两级连接结构对照图',
    caption: '阻容耦合靠串联电容 $C$ 隔断前后级直流工作点，直接耦合靠导线直连支持零频直流信号放大',
    quantities: [
      { symbol: '$C$', meaning: '级间耦合电容，低频容抗 $X_C = \\frac{1}{2\\pi f C}$ 增大导致低频衰减' },
      { symbol: '$A_{u1},\\,A_{u2}$', meaning: '各级在计入后级输入电阻后的电压放大倍数' },
      { symbol: '阻容耦合', meaning: '各级 $Q$ 点相互独立，适合放大交流信号，不适合集成化' },
      { symbol: '直接耦合', meaning: '可放大缓慢变化直流信号，易于集成，须注意各级电位匹配' },
    ],
  },
  Q22: {
    plateId: 'coupling_compare',
    title: '阻容耦合与直接耦合输出电压 $u_O$ 波形基准对照图',
    caption: '阻容耦合输出围绕 $0\\,\\mathrm{V}$ 摆动，单端直接耦合叠加非零直流偏置 $U_{OQ}$，对称差分双端输出 $U_{OQ}=0$',
    quantities: [
      { symbol: '$U_{OQ}$', meaning: '输入为零时的静态输出直流电位' },
      { symbol: '$\\Delta u_o$', meaning: '叠加在静态输出之上的交流信号变化分量' },
      { symbol: '阻容输出', meaning: '输出电容隔断直流分量，故 $u_O = \\Delta u_o$ 且 $U_{OQ} = 0$' },
      { symbol: '差分双端', meaning: '两对称集电极相减 $U_{CQ1} - U_{CQ2} = 0$，兼顾直耦与零直流偏置' },
    ],
  },
  Q23: {
    plateId: 'coupling_compare',
    title: '直接耦合零点漂移机理与共模抑制指标图',
    caption: '输入短路 $\\Delta u_I=0$ 时温度变化经多级放大在输出端形成缓慢漂移 $\\Delta u_O$，须靠差分电路抑制',
    quantities: [
      { symbol: '$\\Delta u_I = 0$', meaning: '输入端无外加信号时的零输入观测条件' },
      { symbol: '$\\Delta u_O \\ne 0$', meaning: '温漂被逐级放大后叠加在输出端的零点漂移电压' },
      { symbol: '$A_{ud},\\,A_{uc}$', meaning: '差分电路对有用差模信号的放大倍数与对共模漂移的放大倍数' },
      { symbol: '$K_{\\mathrm{CMR}}$', meaning: '共模抑制比 $|A_{ud}/A_{uc}|$，数值越大抑制温漂能力越强' },
    ],
  },
  Q24: {
    plateId: 'opamp_modes',
    title: '理想运放开环工作区与饱和输出传输特性图',
    caption: '开环时微小压差即被无穷大增益 $A_{od}$ 放大至饱和电平 $\\pm U_{OM}$，此时虚断成立但虚短不成立',
    quantities: [
      { symbol: '$u_+,\\,u_-$', meaning: '运放同相输入端与反相输入端电位' },
      { symbol: '$A_{od} \\to \\infty$', meaning: '开环差模电压放大倍数，使线性区极窄' },
      { symbol: '$\\pm U_{OM}$', meaning: '正负饱和输出电压上限，取决于供电电源电压' },
      { symbol: '$i_+ = i_- = 0$', meaning: '因 $r_{id} \\to \\infty$，开环下两输入端电流依然为零' },
    ],
  },
  Q25: {
    plateId: 'opamp_modes',
    title: '运放引入正反馈的非线性滞回跳变与门限状态图',
    caption: '正反馈加速输出锁死在 $+U_{OM}$ 或 $-U_{OM}$，仅在状态翻转临界瞬间令 $u_+ = u_-$ 求解阈值',
    quantities: [
      { symbol: '$\\pm U_{OM}$', meaning: '正反馈稳定停留的正负饱和输出电平' },
      { symbol: '$u_+ = u_-$', meaning: '仅在翻转临界点成立的门限电压求解方程' },
      { symbol: '$U_{T+},\\,U_{T-}$', meaning: '上升沿与下降沿对应的上下阈值门限电压' },
      { symbol: '$\\Delta U_T$', meaning: '滞回窗口宽度 $U_{T+} - U_{T-}$，用于提高抗干扰能力' },
    ],
  },
  Q26: {
    plateId: 'opamp_modes',
    title: '运放引入深度负反馈稳定在线性放大区图示',
    caption: '深度负反馈将输出约束在 $|u_o| < U_{OM}$ 线性区，同时满足虚短 $u_+ = u_-$ 与虚断 $i_+ = i_- = 0$',
    quantities: [
      { symbol: '$|u_o| < U_{OM}$', meaning: '输出未饱和、处于线性斜线段的必要前提' },
      { symbol: '$u_+ = u_-$', meaning: '线性区虚短规律，由 $u_+ - u_- = u_o / A_{od} \\to 0$ 推出' },
      { symbol: '$i_+ = i_- = 0$', meaning: '虚断规律，输入支路不分流' },
      { symbol: '$A_f \\approx 1/F$', meaning: '闭环增益仅取决于外部无源反馈网络参数' },
    ],
  },
  Q27: {
    plateId: 'opamp_modes',
    title: '理想运放虚断物理前提 $r_{id} \\to \\infty$ 端口模型图',
    caption: '只要运放理想且输入端之间等效输入电阻 $r_{id} \\to \\infty$，无论开环、正反馈或负反馈均有 $i_+ = i_- = 0$',
    quantities: [
      { symbol: '$r_{id} \\to \\infty$', meaning: '两输入端之间等效开路的差模输入电阻' },
      { symbol: '$i_+,\\,i_-$', meaning: '流入同相端与反相端的输入电流，恒近似为零' },
    ],
  },
  Q28: {
    plateId: 'opamp_modes',
    title: '理想运放虚短成立双条件与虚地特例图',
    caption: '必须同时满足 $A_{od} \\to \\infty$ 与负反馈工作在线性区 $|u_o| < U_{OM}$，当 $u_+=0$ 时反相端呈现虚地',
    quantities: [
      { symbol: '$u_+ - u_- = \\frac{u_o}{A_{od}}$', meaning: '线性区中有限输出除以无穷增益趋近于零' },
      { symbol: '$u_+ = u_-$', meaning: '两输入端电位相等但物理上并未短路' },
      { symbol: '$u_- = u_+ = 0$', meaning: '同相端接地时的反相端虚地特例' },
    ],
  },
  T08: {
    plateId: 'diff_amp_full',
    title: '长尾对称差分放大电路与差模/共模半电路分解图',
    caption: '差模输入时公共射极点电位不变形成交流虚地；共模输入时公共尾电阻 $R_e$ 拆为两支路各带 $2R_e$',
    quantities: [
      { symbol: '$R_e,\\,2R_e$', meaning: '长尾公共射极电阻，直流通路与共模半电路中每侧等效为 $2R_e$' },
      { symbol: '$R_c,\\,R_L/2$', meaning: '双端输出时负载 $R_L$ 跨接两集电极，半电路等效负载为 $R_L/2$' },
      { symbol: '$R_{id},\\,R_{ic}$', meaning: '差模输入电阻 $2(R_b+r_{be})$ 与共模输入电阻 $R_b+r_{be}+2(1+\\beta)R_e$' },
      { symbol: '$A_{ud},\\,A_{uc},\\,K_{\\mathrm{CMR}}$', meaning: '差模增益、共模增益与二者比值共模抑制比' },
    ],
  },
  Q29: {
    plateId: 'diff_amp_full',
    title: '差分放大电路任意输入拆分为差模与共模分量图',
    caption: '任意双端或单端输入均可唯一分解为一对反相对称差模信号 $\\pm u_{Id}/2$ 与一对同相等幅共模信号 $u_{Ic}$',
    quantities: [
      { symbol: '$u_{I1},\\,u_{I2}$', meaning: '左、右两侧基极实际外加输入电压' },
      { symbol: '$u_{Id} = u_{I1} - u_{I2}$', meaning: '两输入端电位之差，即差分电路有效净输入差模电压' },
      { symbol: '$u_{Ic} = \\frac{u_{I1}+u_{I2}}{2}$', meaning: '两输入端算术平均值，代表被抑制的共模成分' },
    ],
  },
  Q30: {
    plateId: 'diff_amp_full',
    title: '差模与共模激励下基极净电流与长尾抵消电流图',
    caption: '差模激励下两管射极变化电流等大反向在尾点抵消；共模激励下两管同相叠加使 $R_e$ 产生强负反馈',
    quantities: [
      { symbol: '$\\Delta i_{B1},\\,\\Delta i_{B2}$', meaning: '差模时大小相等方向相反，共模时大小相等方向相同' },
      { symbol: '$\\Delta i_{Re,d} = 0$', meaning: '差模信号下流过长尾电阻 $R_e$ 的交流电流净增量恒为零' },
      { symbol: '$\\Delta i_{Re,c} = 2\\Delta i_{E1}$', meaning: '共模信号下两管电流叠加使 $R_e$ 压降加倍抑制共模输出' },
      { symbol: '$\\Delta u_{Od} = 2\\Delta u_{C1}$', meaning: '双端输出取两集电极反相电位差，增益为单端输出的 $2$ 倍' },
    ],
  },
  Q31: {
    plateId: 'fb_block_net',
    title: '负反馈闭环框图与串并联净输入量物理位置图',
    caption: '左侧串联反馈按回路电压相减得 $u_{id}$，右侧并联反馈按节点电流相减得 $i_{id}$，下方对照运放与晶体管节点',
    quantities: [
      { symbol: '$u_{id} = u_i - u_f$', meaning: '串联负反馈中实际作用于放大器件输入结的净输入电压' },
      { symbol: '$i_{id} = i_i - i_f$', meaning: '并联负反馈中实际流入放大器件输入端的净输入电流' },
      { symbol: '$\\dot{A},\\,\\dot{F}$', meaning: '开环基本放大倍数与反馈网络传输系数' },
      { symbol: '$u_+ - u_-,\\; u_{be},\\; u_{gs}$', meaning: '分别对应运算放大器、双极型三极管与场效应管的物理净输入电压端口' },
    ],
  },
  Q32: {
    plateId: 'fb_block_net',
    title: '深度负反馈净输入趋近零与闭环增益估算框架图',
    caption: '当环路增益 $|1+AF| \\gg 1$ 时，输入端误差量趋零，利用 $u_i \\approx u_f$ 或 $i_i \\approx i_f$ 直接求 $A_f \\approx 1/F$',
    quantities: [
      { symbol: '$1 + AF$', meaning: '反馈深度，远大于 $1$ 时进入深度负反馈状态' },
      { symbol: '$u_i \\approx u_f$', meaning: '串联深度负反馈中输入端近似虚短，运放满足 $u_+ \\approx u_-$' },
      { symbol: '$i_i \\approx i_f$', meaning: '并联深度负反馈中节点满足输入电流近似等于反馈电流' },
      { symbol: '$A_f \\approx \\frac{1}{F}$', meaning: '闭环放大倍数仅由外部反馈系数倒数决定' },
    ],
  },
  Q33: {
    plateId: 'fb_polarity_topo',
    title: '瞬时极性追踪与电压/电流、串联/并联组态判别图',
    caption: '输出端令 $u_o=0$ 判电压或电流反馈；输入端看反馈量与输入量加于同一点还是异点判并联或串联',
    quantities: [
      { symbol: '$\\oplus / \\ominus$', meaning: '瞬时极性标记，反相级翻号，同相级保号，回送削弱净输入为负反馈' },
      { symbol: '令 $u_o = 0$', meaning: '反馈信号消失为电压反馈，仍有输出电流 $i_o$ 产生反馈为电流反馈' },
      { symbol: '异点接入', meaning: '输入与反馈分别加在两不同电极间，以电压相减属串联反馈' },
      { symbol: '同点接入', meaning: '输入与反馈汇合于同一输入节点，以电流相减属并联反馈' },
    ],
  },
  Q34: {
    plateId: 'fb_ri_ro',
    title: '四种负反馈对 $R_{if}, R_{of}$ 改变规律与环外电阻分界图',
    caption: '环内输入串联乘 $(1+AF)$、并联除 $(1+AF)$；输出电压除 $(1+AF)$、电流乘 $(1+AF)$；环外电阻须单独计入',
    quantities: [
      { symbol: '$R_{if}$', meaning: '仅计入反馈环路内部支路的闭环输入电阻' },
      { symbol: '$R_{of}$', meaning: '不包含外部负载 $R_L$ 的闭环输出电阻' },
      { symbol: '$R_s$', meaning: '位于并联负反馈环路外的输入串联电阻，使总输入电阻为 $R_s + R_{if} \\approx R_s$' },
      { symbol: '$R_b$', meaning: '位于串联负反馈环路外的偏置并联电阻，使总输入电阻为 $R_b \\parallel R_{if} \\approx R_b$' },
    ],
  },
  T09: {
    plateId: 'fb_four_circuits',
    title: '四种组态深度负反馈典型电路与物理量标注四宫格',
    caption: '逐一标明电压串联、电压并联、电流串联、电流并联的输入量、反馈量、输出量与反馈电阻位置',
    quantities: [
      { symbol: '$F_{uu} = u_f/u_o$', meaning: '电压串联负反馈系数，直接求得闭环电压增益 $A_{uf} \\approx 1/F_{uu}$' },
      { symbol: '$F_{iu} = i_f/u_o$', meaning: '电压并联互导反馈系数，依次求互阻 $R_{uf}$，再除以 $R_s$ 得 $A_{usf}$' },
      { symbol: '$F_{ui} = u_f/i_o$', meaning: '电流串联互阻反馈系数，依次求互导 $G_{uf}$，再乘 $\\pm R_L\'$ 得 $A_{uf}$' },
      { symbol: '$F_{ii} = i_f/i_o$', meaning: '电流并联电流反馈系数，依次求电流增益 $A_{if}$，再换算 $A_{usf}$' },
    ],
  },
  T10: {
    plateId: 'fb_multistage',
    title: '多级运放级联大环级间负反馈与端口计算图',
    caption: '追踪跨级瞬时极性链确认大环负反馈组态，利用级间电阻 $R_f$ 列出虚短虚断方程并核对输入输出端口电阻',
    quantities: [
      { symbol: '$A_1,\\,A_2$', meaning: '串联的两级基本运放单元，开环总增益为各级乘积' },
      { symbol: '$R_f$', meaning: '跨越两级从末级输出回连至首级输入的大环级间反馈电阻' },
      { symbol: '$R_s,\\,i_i,\\,i_f$', meaning: '输入串联电阻与首级反相节点处满足 $i_i \\approx i_f$ 的支路电流' },
      { symbol: '$R_{i,\\text{总}}$', meaning: '计入环外串联电阻 $R_s$ 后的整机输入电阻 $R_s + R_{if}$' },
    ],
  },
  T11: {
    plateId: 'opamp_ops_suite',
    title: '集成运放六大基本运算电路全景与电阻电容标注图',
    caption: '覆盖反相比例、同相比例、反相求和、差分减法、反相积分与反相微分，全部基于 $u_-=u_+$ 与节点基尔霍夫电流定律导出',
    quantities: [
      { symbol: '$R_1,\\,R_2,\\,R_f$', meaning: '输入支路电阻与跨接在反相端和输出端之间的反馈电阻' },
      { symbol: '$u_{i1},\\,u_{i2},\\,u_o$', meaning: '单端或双端输入电压与运算输出电压' },
      { symbol: '$u_-,\\,u_+$', meaning: '线性区虚短节点，反相电路接地得虚地 $u_- = 0$' },
      { symbol: '$R,\\,C$', meaning: '积分器与微分器的时间常数元件，决定斜率系数 $-1/(RC)$ 与 $-RC$' },
    ],
  },
  Q35: {
    plateId: 'wien_bridge',
    title: 'RC 文氏桥正弦波振荡电路双支路结构与选频特性图',
    caption: '右侧同相端串并联 $R, C$ 选频正反馈网络在 $f_0$ 处零相移且衰减 $1/3$，反相端负反馈放大臂提供增益 $> 3$',
    quantities: [
      { symbol: '$R,\\,C$', meaning: '串联臂与并联臂对称选频元件，唯一决定振荡频率 $f_0 = \\frac{1}{2\\pi RC}$' },
      { symbol: '$\\dot{F}(f_0) = \\frac{1}{3}$', meaning: '谐振点处正反馈网络幅值最大且相移 $\\varphi_F = 0^\\circ$' },
      { symbol: '$R_1,\\,R_f$', meaning: '同相比例放大负反馈电阻，决定闭环增益 $A_{uf} = 1 + R_f/R_1$' },
      { symbol: '$\\dot{A}\\dot{F} = 1$', meaning: '振幅平衡与相位平衡自激振荡充要条件' },
    ],
  },
  Q36: {
    plateId: 'wien_bridge',
    title: 'RC 文氏桥对基本放大电路 $A$ 端口电阻要求图示',
    caption: '同相放大臂输入端接选频网络要求 $R_i \\to \\infty$ 不分流，输出端驱动选频网络要求 $R_o \\to 0$ 不分压',
    quantities: [
      { symbol: '$R_i \\to \\infty$', meaning: '避免基本放大电路输入端对并联 $RC$ 臂分流而改变 $f_0$ 与 $\\dot{F}$' },
      { symbol: '$R_o \\to 0$', meaning: '避免基本放大电路内阻串入串联 $RC$ 臂而改变选频网络参数' },
      { symbol: '$\\varphi_A = 0^\\circ$', meaning: '配合选频网络零相移实现总相移 $0^\\circ$ 正反馈' },
      { symbol: '$A_{uf} > 3$', meaning: '起振时必须提供大于 $3$ 倍的同相电压放大倍数' },
    ],
  },
  Q37: {
    plateId: 'wien_bridge',
    title: '文氏桥采用电压串联负反馈优化 $R_{if}, R_{of}$ 机理图',
    caption: '反相端接入负反馈电阻 $R_f, R_1$ 构成同相比例电压串联负反馈，同时满足高输入电阻与低输出电阻',
    quantities: [
      { symbol: '$R_{if} = (1+AF)R_i$', meaning: '串联负反馈大幅抬高同相端输入电阻，减轻选频网络负载' },
      { symbol: '$R_{of} = \\frac{R_o}{1+AF}$', meaning: '电压负反馈大幅压低输出电阻，使输出近似理想电压源' },
      { symbol: '$A_{uf} = 1 + \\frac{R_f}{R_1}$', meaning: '同相比例闭环增益稳定且相位满足 $\\varphi_A = 0^\\circ$' },
    ],
  },
  Q38: {
    plateId: 'wien_bridge',
    title: 'RC 文氏桥热敏电阻与反并联二极管自动稳幅位置图',
    caption: '输出幅度增大时自动降低负反馈放大倍数至 $A_{uf}=3$，防止削顶失真；正温度系数热敏电阻接 $R_1$，负温度系数热敏电阻或二极管接 $R_f$',
    quantities: [
      { symbol: '$R_1$ 接正温度系数热敏电阻', meaning: '随 $u_O$ 升高时阻值增大，压低 $A_{uf}=1+R_f/R_1$' },
      { symbol: '$R_f$ 接负温度系数热敏电阻', meaning: '随 $u_O$ 升高时阻值减小，同样压低 $A_{uf}$' },
      { symbol: '$R_{f1},\\,R_{f2},\\,D_1,D_2$', meaning: '幅度增大使反并联二极管导通，动态电阻 $r_d$ 并联 $R_{f2}$ 压低 $R_{f\\mathrm{eq}}$' },
    ],
  },
  Q39: {
    plateId: 'wien_bridge',
    title: 'RC 文氏桥调频元件参数与起振电阻下限计算图',
    caption: '串并联双联电位器同步改变总电阻实现频率连续可调，负反馈臂总阻值必须满足 $R_{f\\text{总}} > 2R_{\\text{地}}$',
    quantities: [
      { symbol: '$R_1,\\,R_2,\\,C$', meaning: '选频串联与并联臂固定电阻、电位器及对称电容，决定 $f_{0\\min}$ 与 $f_{0\\max}$' },
      { symbol: '$R_{f\\text{总}}$', meaning: '跨接在输出端与反相端之间的负反馈总电阻，决定起振裕量' },
      { symbol: '$R_{\\text{地}}$', meaning: '反相端接地电阻，要求 $R_{f\\text{总}} > 2R_{\\text{地}}$ 方能可靠起振' },
    ],
  },
  Q40: {
    plateId: 'wien_bridge',
    title: 'RC 文氏桥停振、削顶失真与 $R_f$ 开短路故障对照图',
    caption: '对比 $R_f$ 短路停振、$R_f < 2R_1$ 不起振、$R_f \\gg 2R_1$ 削顶以及 $R_f$ 开路变成饱和方波四种工况',
    quantities: [
      { symbol: '$R_f = 0$', meaning: '短路变为电压跟随器 $A_{uf}=1 < 3$，电路无法起振' },
      { symbol: '$R_f \\to \\infty$', meaning: '开路失去负反馈，增益趋于开环无穷大，输出跳变为饱和方波 $\\pm U_{OM}$' },
      { symbol: '$R_f < 2R_1$', meaning: '环路增益 $|\\dot{A}\\dot{F}| < 1$，衰减停振，须增大 $R_f$ 或减小 $R_1$' },
      { symbol: '$R_f \\gg 2R_1$', meaning: '起振过强进入饱和削顶失真，须减小 $R_f$ 或加入稳幅支路' },
    ],
  },
  Q41: {
    plateId: 'comparator_hyst',
    title: '滞回电压比较器电路节点与双向阈值传输特性图',
    caption: '左图标出正反馈分压电阻 $R_1, R_2$ 与双向稳压限幅管 $\\pm U_Z$，右图给出阈值 $\\pm U_T$、回差 $\\Delta U$ 与跳变箭头',
    quantities: [
      { symbol: '$u_I,\\,u_O$', meaning: '比较器输入信号电压与经稳压管钳位后的阶跃输出 $\\pm U_Z$' },
      { symbol: '$u_P,\\,u_N$', meaning: '运放同相端与反相端电位，令 $u_P = u_N$ 即求出翻转阈值' },
      { symbol: '$R_1,\\,R_2$', meaning: '正反馈分压网络电阻，反相输入时 $U_T = \\frac{R_1}{R_1+R_2}U_Z$，同相输入时 $U_T = \\frac{R_1}{R_2}U_Z$' },
      { symbol: '$\\Delta U = |U_{T1} - U_{T2}|$', meaning: '滞回环横向宽度，表示电路抗输入噪声抖动的能力' },
    ],
  },
  Q42: {
    plateId: 'wave_gen_cascade',
    title: '反相积分电路元件标注与方波激励线性斜坡波形图',
    caption: '反相端虚地使输入恒定电流 $u_I / R$ 对反馈电容 $C$ 线性充电，方波输入直接积分为三角波斜坡',
    quantities: [
      { symbol: '$R,\\,C$', meaning: '积分输入电阻与反馈积分电容，乘积 $RC$ 为时间常数' },
      { symbol: '$u_I,\\,u_O(t)$', meaning: '常量方波输入使输出按恒定斜率 $-u_I / (RC)$ 线性变化' },
      { symbol: '$u_O(t_1)$', meaning: '积分起始时刻 $t_1$ 的初值电平' },
      { symbol: '$\\Delta u_O = 2U_T$', meaning: '半个周期 $T/2$ 内三角波从 $-U_T$ 线性上升到 $+U_T$ 的峰峰值' },
    ],
  },
  Q43: {
    plateId: 'wave_gen_cascade',
    title: '滞回比较器与积分器级联方波-三角波发生电路与同步波形图',
    caption: '前级滞回比较器 $A_1$ 输出方波 $u_{O1}=\\pm U_Z$，后级反相积分器 $A_2$ 输出三角波 $u_{O2}$ 并回馈触发翻转',
    quantities: [
      { symbol: '$R_1,\\,R_2$', meaning: '决定比较器翻转门限与三角波峰值 $\\pm U_{Om} = \\pm U_T = \\pm \\frac{R_1}{R_2}U_Z$' },
      { symbol: '$R_3,\\,C$', meaning: '积分器充放电时间常数元件，与 $R_1/R_2$ 共同决定振荡周期 $T$' },
      { symbol: '$\\pm U_Z$', meaning: '前级方波输出限幅电平，决定积分斜率大小 $\\frac{U_Z}{R_3 C}$' },
      { symbol: '$T,\\,T/2$', meaning: '完整振荡周期与单段斜坡上升或下降半周期时长' },
    ],
  },
  T12: {
    plateId: 'wave_gen_cascade',
    title: '运放级联综合波形发生与脉宽调制同轴波形图',
    caption: '按分块判区思路拆解比较器、积分器与占空比调制级，逐级求得幅值 $\\pm U_T$、周期 $T$ 与高电平脉宽 $T_1$',
    quantities: [
      { symbol: '$A_1,\\,A_2$', meaning: '滞回比较器与反相积分器构成主振荡闭环，输出同步方波与三角波' },
      { symbol: '$\\pm U_T,\\,T$', meaning: '三角波峰峰值与周期，直接作为后级比较器调制基准载波' },
      { symbol: '$u_I$', meaning: '外加直流调制控制电压，与三角波交点决定脉宽翻转时刻' },
      { symbol: '$T_1,\\,\\delta = T_1/T$', meaning: '输出矩形波高电平持续时间与占空比' },
    ],
  },
  L25: {
    plateId: 'bjt_three_region_bias',
    title: '2025 年期末总复习全 16 页高频电路物理量对照图',
    caption: '随当前翻阅的 L25 总复习页码自动切换对应章节的标注电路图与交互实验台',
    quantities: [
      { symbol: '$V_{\\mathrm{BB}},\\,R_{\\mathrm{b}},\\,I_{\\mathrm{B}}$', meaning: '基极输入偏置回路参数，决定发射结是否导通与基极电流大小' },
      { symbol: '$V_{\\mathrm{CC}},\\,R_{\\mathrm{c}},\\,I_{\\mathrm{C}}$', meaning: '集电极供电与负载回路参数，决定临界饱和电流 $I_{\\mathrm{BS}}$' },
      { symbol: '$u_{\\mathrm{O}} = u_{\\mathrm{CE}}$', meaning: '输出端口电压，放大区等于 $V_{\\mathrm{CC}} - I_{\\mathrm{C}} R_{\\mathrm{c}}$，饱和区钳位在 $U_{\\mathrm{CES}}$' },
      { symbol: '$U_{\\mathrm{BEQ}},\\,U_{\\mathrm{CES}}$', meaning: '发射结导通压降与临界饱和集射压降' },
    ],
  },
};

const L25_SLIDE_TARGET_SEQUENCE: string[] = [
  'L25',
  'T01',
  'T01',
  'T02',
  'Q10',
  'L25',
  'T04',
  'T07',
  'T06',
  'Q33',
  'T10',
  'T10',
  'Q39',
  'T12',
  'T12',
  'T12',
];

const L25_PAGE_FORMULAS: FormulaChip[][] = [
  [
    { label: '稳压安全区间', latex: 'I_{Z\\min} \\le I_Z \\le I_{Z\\max}' },
    { label: '临界饱和基流', latex: 'I_{BS} = \\frac{V_{CC} - U_{CES}}{\\beta R_c}' },
    { label: '深度负反馈', latex: 'A_f \\approx \\frac{1}{F}' },
  ],
  [
    { label: '正向导通条件', latex: 'U_A - U_K \\ge U_{\\mathrm{on}} \\approx 0.7\\,\\mathrm{V}' },
    { label: '双向限幅门限', latex: 'u_o = \\pm(U_{\\mathrm{ref}} + U_{\\mathrm{on}}) = \\pm 3.7\\,\\mathrm{V}' },
  ],
  [
    { label: '导通钳位电位', latex: 'U_O = U_A - U_{\\mathrm{on}} = U_K + U_{\\mathrm{on}}' },
    { label: '假设检验准则', latex: 'I_D > 0,\\; U_A - U_K < U_{\\mathrm{on}}' },
  ],
  [
    { label: '限流回路分配', latex: 'I_R = \\frac{U_I - U_Z}{R} = I_Z + I_L' },
    { label: '最小负载电阻', latex: 'I_{Z\\min} \\le I_Z \\le I_{Z\\max},\\; R_{L\\min} = \\frac{U_Z}{I_{L\\max}}' },
  ],
  [
    { label: '并联稳压判据', latex: 'U_{Z1} < U_{Z2},\\; U_O = U_{Z1}' },
    { label: '稳压支路电流', latex: 'I_Z = \\frac{U_I - U_Z}{R} - \\frac{U_Z}{R_L}' },
  ],
  [
    { label: '基极输入电流', latex: 'I_B = \\frac{V_{BB} - U_{BEQ}}{R_b}' },
    { label: '临界饱和电流', latex: 'I_{BS} = \\frac{V_{CC} - U_{CES}}{\\beta R_c},\\; u_O = V_{CC} - I_C R_c' },
  ],
  [
    { label: '分压偏置估算', latex: 'U_{BQ} \\approx \\frac{R_{b2}}{R_{b1}+R_{b2}} V_{CC},\\; I_{EQ} = \\frac{U_{BQ} - U_{BEQ}}{R_e}' },
    { label: '微变输入电阻', latex: 'r_{be} = r_{bb\'} + (1+\\beta)\\frac{26\\,\\mathrm{mV}}{I_{EQ}}' },
  ],
  [
    { label: '级联交流负载', latex: 'R_{L1}\' = R_{c1} \\parallel R_{i2},\\; \\dot{A}_u = \\dot{A}_{u1} \\cdot \\dot{A}_{u2}' },
    { label: '共集输入输出阻', latex: 'R_{i2} \\approx r_{be2} + (1+\\beta_2)R_{e2},\\; R_o \\approx R_{e2} \\parallel \\frac{r_{be2}+R_{c1}}{1+\\beta_2}' },
  ],
  [
    { label: '结型转移方程', latex: 'i_D = I_{DSS}\\left(1 - \\frac{u_{GS}}{U_{GS(\\mathrm{off})}}\\right)^2' },
    { label: '跨导与共源增益', latex: 'g_m = -\\frac{2 I_{DSS}}{U_{GS(\\mathrm{off})}}\\left(1 - \\frac{U_{GSQ}}{U_{GS(\\mathrm{off})}}\\right),\\; \\dot{A}_u = -g_m R_d' },
  ],
  [
    { label: '电流串联反馈', latex: '\\dot{F}_r = \\frac{R_2 R_9}{R_2 + R_4 + R_9},\\; \\dot{A}_{uf} \\approx -\\frac{1}{\\dot{F}_r} R_L\'' },
    { label: '电流并联反馈', latex: '\\dot{F}_i = \\frac{R_{e3}}{R_{e3} + R_f},\\; \\dot{A}_{uf} \\approx \\left(1 + \\frac{R_f}{R_{e3}}\\right)\\frac{R_{c3}}{R_{b1}}' },
  ],
  [
    { label: '电压并联估算', latex: 'F_g = -\\frac{1}{R_3},\\; A_{rf} \\approx -R_3,\\; A_{uf} \\approx -\\frac{R_3}{R_1}' },
    { label: '有源电压串联', latex: 'F_u = \\frac{u_{o2}}{u_o} = 2,\\; A_{uf} = \\frac{1}{F_u} = 0.5' },
  ],
  [
    { label: '前向增益与反馈', latex: 'A_u = A_{u1} A_{u2} = -110,\\; F_g = -\\frac{1}{R_5}' },
    { label: '深度近似与输入阻', latex: 'A_{usf} \\approx -\\frac{R_5}{R_s},\\; R_{if} = \\frac{R_{iA}}{1 + T}' },
  ],
  [
    { label: '文氏桥振荡频率', latex: 'f_0 = \\frac{1}{2\\pi R C}' },
    { label: '起振幅度条件', latex: 'A_u = 1 + \\frac{R_f + R_W\'}{R} > 3' },
  ],
  [
    { label: '滞回阈值与周期', latex: '\\pm U_T = \\pm \\frac{R_2}{R_3} U_{OM},\\; T = 4 R_1 C \\frac{R_2}{R_3}' },
    { label: '脉宽调制占空比', latex: '\\delta = \\frac{U_T + u_I}{2 U_T} = \\frac{6 + u_I}{12}' },
  ],
  [
    { label: '叠加法求门限', latex: 'u_{P2} = \\frac{R_2}{R_2+R_3}u_{O2} + \\frac{R_3}{R_2+R_3}u_{O1} = 0' },
    { label: '反相积分斜率', latex: '\\frac{\\mathrm{d}u_{O1}}{\\mathrm{d}t} = -\\frac{u_{O2}}{R_1 C}' },
  ],
  [
    { label: '高电平脉宽', latex: 'T_1 = \\frac{6 + u_I}{600}\\,\\mathrm{s},\\; \\delta = \\frac{6 + u_I}{12}' },
    { label: '比较器翻转条件', latex: 'u_{O1} < u_I,\\; u_{O3} = +U_{OM}' },
  ],
];

export function getDiagramSpecForTargetSlide(
  targetId: string,
  slideIdx: number,
): FormulaDiagramSpec {
  if (targetId === 'L25') {
    const mapped = L25_SLIDE_TARGET_SEQUENCE[slideIdx] ?? 'L25';
    return TARGET_DIAGRAM_MAP[mapped] ?? TARGET_DIAGRAM_MAP.L25;
  }
  return TARGET_DIAGRAM_MAP[targetId] ?? TARGET_DIAGRAM_MAP.Q01;
}

export interface PracticeFormulaVisualMatch {
  spec: FormulaDiagramSpec;
  formulas: FormulaChip[];
}

/**
 * Pick the exact physical-quantity diagram and concise review formulas
 * right before each practice question. Overrides the parent target plate
 * when a multi-topic chapter question specifically targets a distinct sub-circuit.
 */
export function resolvePracticeQuestionVisual(
  q: PracticeQuestion,
  parentTarget: OutlineTarget,
): PracticeFormulaVisualMatch {
  const baseSpec = TARGET_DIAGRAM_MAP[parentTarget.id] ?? TARGET_DIAGRAM_MAP.Q01;
  const stem = `${q.sourceLabel ?? ''} ${q.stemMarkdown ?? ''}`;

  if (parentTarget.id === 'L25' && q.id.startsWith('AE-P68-Q')) {
    const num = Number(q.id.slice(-2));
    const idx = Math.max(0, Math.min(15, num - 1));
    const mappedTid = L25_SLIDE_TARGET_SEQUENCE[idx] ?? 'L25';
    const mappedSpec = TARGET_DIAGRAM_MAP[mappedTid] ?? baseSpec;
    return {
      spec: mappedSpec,
      formulas: L25_PAGE_FORMULAS[idx] ?? parentTarget.note.examKeyFormulas.slice(0, 3),
    };
  }

  // Sub-circuit refinements across multi-topic synthesis targets
  if (parentTarget.id === 'T05' && /运放/.test(stem) && /反馈/.test(stem)) {
    return {
      spec: TARGET_DIAGRAM_MAP.Q33,
      formulas: parentTarget.note.examKeyFormulas.slice(0, 3),
    };
  }

  if (parentTarget.id === 'Q23' && /差分放大|长尾式差分/.test(stem)) {
    return {
      spec: TARGET_DIAGRAM_MAP.T08,
      formulas: parentTarget.note.examKeyFormulas.slice(0, 3),
    };
  }

  if ((parentTarget.id === 'Q25' || parentTarget.id === 'Q27') && /比较器|滞回|回差|传输特性|门限|阈值/.test(stem)) {
    return {
      spec: TARGET_DIAGRAM_MAP.Q41,
      formulas: [
        { label: '翻转门限方程', latex: 'u_P = u_N,\\; i_P = i_N = 0' },
        { label: '滞回窗口宽度', latex: '\\Delta U = |U_{T1} - U_{T2}|' },
      ],
    };
  }

  if (parentTarget.id === 'Q26' && /是否为负反馈|判断.*负反馈|引入.*负反馈/.test(stem) && !/比例运算|求和|积分/.test(stem)) {
    return {
      spec: TARGET_DIAGRAM_MAP.Q33,
      formulas: parentTarget.note.examKeyFormulas.slice(0, 3),
    };
  }

  if (['Q35', 'Q36', 'Q37', 'Q39'].includes(parentTarget.id)) {
    if (
      /负反馈组态|级间.*反馈|两级反馈|选择合适的交流负反馈|深度负反馈/.test(stem) &&
      !/文氏|正弦波振荡|选频|起振/.test(stem)
    ) {
      return {
        spec: /级间|两级/.test(stem) ? TARGET_DIAGRAM_MAP.T10 : TARGET_DIAGRAM_MAP.T09,
        formulas: [
          { label: '深度负反馈', latex: 'A_f \\approx \\frac{1}{F}' },
          { label: '端口电阻变换', latex: 'R_{if} = R_i(1+AF)^{\\pm 1},\\; R_{of} = R_o(1+AF)^{\\mp 1}' },
        ],
      };
    }
    if (/最大输出电压幅值|稳压管.*稳定电压|方波|三角波|比较器/.test(stem) && !/文氏|正弦|选频/.test(stem)) {
      return {
        spec: TARGET_DIAGRAM_MAP.T12,
        formulas: [
          { label: '滞回门限', latex: 'u_P = u_N,\\; u_{O1} = \\pm U_Z' },
          { label: '振荡周期', latex: 'T = 4 R C \\frac{R_1}{R_2}' },
        ],
      };
    }
  }

  // Specific sub-circuit refinement inside broad synthesis targets (T11, T12, T03, T09, etc.)
  if (parentTarget.id === 'T12') {
    if (/文氏|正弦波振荡|起振/.test(stem) && !/三角波|方波|比较器/.test(stem)) {
      return {
        spec: TARGET_DIAGRAM_MAP.Q39,
        formulas: [
          { label: '振荡频率', latex: 'f_0 = \\frac{1}{2\\pi RC}' },
          { label: '起振条件', latex: 'A_{uf} = 1 + \\frac{R_f}{R_1} > 3 \\; (R_f > 2R_1)' },
        ],
      };
    }
    if (/比较器|传输特性|滞回/.test(stem) && !/积分|三角波|占空比|脉宽/.test(stem)) {
      return {
        spec: TARGET_DIAGRAM_MAP.Q41,
        formulas: [
          { label: '阈值求解', latex: 'u_P = u_N,\\; i_P = i_N = 0' },
          { label: '回差电压', latex: '\\Delta U = |U_{T1} - U_{T2}|' },
        ],
      };
    }
  }

  if (parentTarget.id === 'T11') {
    if (/积分/.test(stem) && !/微分|求和|差分/.test(stem)) {
      return {
        spec: TARGET_DIAGRAM_MAP.Q42,
        formulas: [
          { label: '反相积分关系', latex: 'u_o(t) = -\\frac{1}{RC}\\int_0^t u_i(\\tau)\\,\\mathrm{d}\\tau + u_o(0)' },
          { label: '虚短虚断', latex: 'u_- = u_+ = 0,\\; i_- = i_+ = 0' },
        ],
      };
    }
    if (/比较器/.test(stem)) {
      return {
        spec: TARGET_DIAGRAM_MAP.Q41,
        formulas: [
          { label: '阈值条件', latex: 'u_P = u_N,\\; i_P = i_N = 0' },
          { label: '限幅输出', latex: 'u_O = \\pm U_Z \\text{ 或 } \\pm U_{OM}' },
        ],
      };
    }
  }

  if (parentTarget.id === 'T01' && /稳压管|稳压二极管/.test(stem)) {
    return {
      spec: TARGET_DIAGRAM_MAP.Q10,
      formulas: [
        { label: '节点检验', latex: 'I_Z = I_R - I_L = \\frac{U_I - U_Z}{R} - \\frac{U_Z}{R_L}' },
        { label: '稳压区间', latex: 'I_{Z\\min} \\le I_Z \\le I_{Z\\max}' },
      ],
    };
  }

  // Pick up to 3 most focused formulas from parent target (or 4 for T11 op-amp ops)
  const maxChips = parentTarget.id === 'T11' ? 4 : 3;
  let pickedFormulas = parentTarget.note.examKeyFormulas.slice(0, maxChips);

  if (parentTarget.id === 'T11') {
    const allF = parentTarget.note.examKeyFormulas;
    const matched = allF.filter((f) => {
      if (/反相比例/.test(f.label) && /反相/.test(stem)) return true;
      if (/同相比例/.test(f.label) && /同相/.test(stem)) return true;
      if (/加法|求和/.test(f.label) && /加|求和|u_\{?i2\}?|u_\{?I2\}?/.test(stem)) return true;
      if (/差分|减法/.test(f.label) && /减|差/.test(stem)) return true;
      if (/微分/.test(f.label) && /微分/.test(stem)) return true;
      if (/积分/.test(f.label) && /积分/.test(stem)) return true;
      return false;
    });
    if (matched.length > 0) {
      pickedFormulas = matched.slice(0, 3);
    }
  }

  return {
    spec: baseSpec,
    formulas: pickedFormulas,
  };
}
