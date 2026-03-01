import { AnimationRegistry } from './registry';
import { SimpleHarmonic } from './physics/SimpleHarmonic';
import { WaveForm } from './physics/WaveForm';
import { Projectile } from './physics/Projectile';
import { ForceVector } from './physics/ForceVector';
import { ElectricField } from './physics/ElectricField';
import { FunctionGraph } from './math/FunctionGraph';
import { GeometryTransform } from './math/GeometryTransform';
import { VectorOperation } from './math/VectorOperation';
import { DerivativeTangent } from './math/DerivativeTangent';
import { ProbabilityDist } from './math/ProbabilityDist';
import { Molecule3D } from './chemistry/Molecule3D';
import { ChemReaction } from './chemistry/ChemReaction';
import { PeriodicTrend } from './chemistry/PeriodicTrend';
import { Electrolysis } from './chemistry/Electrolysis';
import { MolecularStructure } from './chemistry/MolecularStructure';

export const defaultRegistry = new AnimationRegistry();

// Physics (5)
defaultRegistry.register({ name: 'SimpleHarmonic', subject: 'physics', renderer: 'svg', keywords: ['简谐运动', '振动', '弹簧', 'SHM'], description: '简谐运动，支持振幅、频率、阻尼调节', component: SimpleHarmonic });
defaultRegistry.register({ name: 'WaveForm', subject: 'physics', renderer: 'canvas2d', keywords: ['波', '波形', '波长', '频率', '横波'], description: '波形传播动画', component: WaveForm });
defaultRegistry.register({ name: 'Projectile', subject: 'physics', renderer: 'canvas2d', keywords: ['抛体', '运动', '抛物线', '初速度', '重力'], description: '抛体运动轨迹', component: Projectile });
defaultRegistry.register({ name: 'ForceVector', subject: 'physics', renderer: 'r3f', keywords: ['力', '合成', '分解', '矢量', 'F=ma'], description: '3D力的合成与分解', component: ForceVector });
defaultRegistry.register({ name: 'ElectricField', subject: 'physics', renderer: 'r3f', keywords: ['电场', '电荷', '库仑力', '场线'], description: '点电荷电场可视化', component: ElectricField });

// Math (5)
defaultRegistry.register({ name: 'FunctionGraph', subject: 'math', renderer: 'svg', keywords: ['函数', '图像', '曲线', '坐标系'], description: '任意函数图像绘制', component: FunctionGraph });
defaultRegistry.register({ name: 'GeometryTransform', subject: 'math', renderer: 'svg', keywords: ['几何', '变换', '旋转', '缩放', '平移', '反射'], description: '几何图形变换动画', component: GeometryTransform });
defaultRegistry.register({ name: 'VectorOperation', subject: 'math', renderer: 'canvas2d', keywords: ['向量', '矢量', '加法', '减法'], description: '2D向量运算可视化', component: VectorOperation });
defaultRegistry.register({ name: 'DerivativeTangent', subject: 'math', renderer: 'svg', keywords: ['导数', '切线', '斜率', '微分'], description: '函数导数与切线', component: DerivativeTangent });
defaultRegistry.register({ name: 'ProbabilityDist', subject: 'math', renderer: 'svg', keywords: ['概率', '分布', '正态', '统计'], description: '概率分布曲线', component: ProbabilityDist });

// Chemistry (5)
defaultRegistry.register({ name: 'Molecule3D', subject: 'chemistry', renderer: 'r3f', keywords: ['分子', '3D', '结构', '化学键', 'VSEPR'], description: '分子3D球棍模型', component: Molecule3D });
defaultRegistry.register({ name: 'ChemReaction', subject: 'chemistry', renderer: 'svg', keywords: ['化学反应', '方程式', '反应物', '生成物'], description: '化学反应方程式动画', component: ChemReaction });
defaultRegistry.register({ name: 'PeriodicTrend', subject: 'chemistry', renderer: 'svg', keywords: ['元素周期律', '电负性', '原子半径', '电离能'], description: '元素周期律趋势图', component: PeriodicTrend });
defaultRegistry.register({ name: 'Electrolysis', subject: 'chemistry', renderer: 'canvas2d', keywords: ['电解', '阴极', '阳极', '电极'], description: '电解池动画', component: Electrolysis });
defaultRegistry.register({ name: 'MolecularStructure', subject: 'chemistry', renderer: 'svg', keywords: ['结构式', '路易斯结构', '化学键', '共价键'], description: '分子结构式SVG', component: MolecularStructure });
