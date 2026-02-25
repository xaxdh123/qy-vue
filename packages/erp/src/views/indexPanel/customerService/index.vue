<template>
  <div class="min-h-screen bg-slate-50 p-4 md:p-8 font-sans">
    <div class=" mx-auto">
      
      <div class="grid grid-cols-4 gap-5 mb-8">
        <div v-for="item in kpiData" :key="item.title" 
             class="bg-white rounded-2xl p-6 shadow-[0_2px_15px_-3px_rgba(0,0,0,0.07)] border border-white flex flex-col justify-between hover:translate-y-[-4px] transition-transform duration-300">
          <div>
            <div class="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">{{ item.title }}</div>
            <div class="flex items-baseline">
              <span class="text-sm font-medium text-slate-400 mr-1">{{ item.prefix }}</span>
              <span class="text-2xl font-black text-slate-800">{{ item.value }}</span>
            </div>
          </div>
          <div v-if="item.progress" class="mt-4">
            <div class="flex justify-between text-[10px] mb-1.5 font-bold text-blue-600">
              <span>完成率</span>
              <span>{{ item.progress }}%</span>
            </div>
            <div class="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
              <div class="h-full bg-gradient-to-r from-blue-400 to-blue-600 rounded-full" :style="{ width: item.progress + '%' }"></div>
            </div>
          </div>
          <div v-else class="mt-4 flex items-center gap-1.5 text-[10px] text-emerald-500 font-bold uppercase">
            <span class="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
            Stable Status
          </div>
        </div>
      </div>

      <div class="grid grid-cols-2 lg:grid-cols-12 gap-6 mb-8">
        <div class="lg:col-span-8 bg-white rounded-3xl p-6 shadow-sm border border-slate-100">
          <div class="flex items-center justify-between mb-6">
            <h3 class="font-bold text-slate-800 flex items-center gap-2">
              <span class="w-1.5 h-5 bg-blue-600 rounded-full"></span>
              团队月度业绩排行
            </h3>
            <div class="text-[10px] font-bold text-slate-400 bg-slate-100 px-2 py-1 rounded-md">月度数据汇总</div>
          </div>
          <div ref="monthRankRef" class="h-[360px] w-full"></div>
        </div>

        <div class="lg:col-span-4 bg-white rounded-3xl p-6 shadow-sm border border-slate-100">
          <div class="flex items-center justify-between mb-6">
            <h3 class="font-bold text-slate-800">转化率排行榜</h3>
          </div>
          <div ref="convertRateRef" class="h-[360px] w-full"></div>
        </div>
      </div>

      <div class="grid grid-cols-2 gap-6">
        <div class="lg:col-span-4 bg-white rounded-3xl p-6 shadow-sm border border-slate-100">
          <h3 class="font-bold text-slate-800 mb-6">客户状态/应用产品</h3>
          <div ref="statusPieRef" class="h-[300px] w-full"></div>
        </div>

        <div class="lg:col-span-8 bg-white rounded-3xl p-6 shadow-sm border border-slate-100">
          <div class="flex justify-between items-start mb-6">
            <div>
              <h3 class="font-bold text-slate-800">近 30 日询单趋势曲线</h3>
              <p class="text-[10px] text-slate-400 mt-1">反映业务增长波动</p>
            </div>
          </div>
          <div ref="orderTrendRef" class="h-[300px] w-full"></div>
        </div>
      </div>

    </div>
  </div>
</template>

<script setup>
import { onMounted, ref, onUnmounted } from 'vue';
import * as echarts from 'echarts';

const monthRankRef = ref(null);
const convertRateRef = ref(null);
const statusPieRef = ref(null);
const orderTrendRef = ref(null);
let charts = [];

const kpiData = [
  { title: '本月累计销售', value: '473,881', color: '#2563eb', prefix: '¥', progress: 83 },
  { title: '业绩目标额', value: '570,000', color: '#3b82f6', prefix: '¥' },
  { title: '昨日业绩统计', value: '27,054', color: '#0ea5e9', prefix: '¥' },
  { title: '今日实时业绩', value: '6,115', color: '#2563eb', prefix: '¥' },
];

const initCharts = () => {
  // 设置 ECharts 默认配置，让图表颜色与 UI 统一
  const blueGradient = new echarts.graphic.LinearGradient(0, 0, 1, 0, [
    { offset: 0, color: '#60a5fa' },
    { offset: 1, color: '#2563eb' }
  ]);

  // 1. 团队排行 (横向)
  const monthChart = echarts.init(monthRankRef.value);
  monthChart.setOption({
    grid: { left: '3%', right: '10%', top: '5%', bottom: '5%', containLabel: true },
    xAxis: { type: 'value', show: false },
    yAxis: { 
      type: 'category', 
      data: ['宋佑江', '郑泉', '陈媛媛', '起印-悍创'],
      axisLine: { show: false },
      axisTick: { show: false },
      axisLabel: { color: '#64748b', fontWeight: 'bold', fontSize: 12 }
    },
    series: [{
      type: 'bar', barWidth: 20, data: [26521, 220723, 236698, 276217],
      itemStyle: { color: blueGradient, borderRadius: 10 },
      label: { show: true, position: 'right', formatter: '¥{c}', fontWeight: 'bold' }
    }]
  });

  // 2. 转化率排行
  const convertChart = echarts.init(convertRateRef.value);
  convertChart.setOption({
    grid: { left: '5%', right: '15%', top: '5%', bottom: '5%', containLabel: true },
    xAxis: { max: 100, splitLine: { show: false } },
    yAxis: { type: 'category', data: ['起印', '郑泉', '陈媛媛', '宋佑江'], inverse: true, axisLine: { show: false } },
    series: [{
      type: 'bar', barWidth: 15, data: [94.9, 85.0, 55.9, 17.4],
      itemStyle: { color: '#0ea5e9', borderRadius: 5 },
      label: { show: true, position: 'right', formatter: '{c}%' }
    }]
  });

  // 3. 客户分布
  const statusChart = echarts.init(statusPieRef.value);
  statusChart.setOption({
    color: ['#2563eb', '#60a5fa', '#93c5fd', '#e2e8f0'],
    series: [{
      type: 'pie', radius: ['50%', '80%'],
      itemStyle: { borderRadius: 8, borderColor: '#fff', borderWidth: 2 },
      label: { show: false },
      data: [{ value: 1590, name: '礼盒' }, { value: 898, name: '彩色' }, { value: 271, name: '未知' }, { value: 127, name: '现货' }]
    }]
  });

  // 4. 趋势图
  const trendChart = echarts.init(orderTrendRef.value);
  trendChart.setOption({
    grid: { left: '2%', right: '2%', top: '10%', bottom: '5%', containLabel: true },
    xAxis: { type: 'category', boundaryGap: false, data: Array.from({length: 12}, (_, i) => `${i+1}月`), axisLine: { show: false } },
    yAxis: { type: 'value', splitLine: { lineStyle: { type: 'dashed', color: '#f1f5f9' } } },
    series: [{
      type: 'line', smooth: true, showSymbol: false,
      lineStyle: { width: 4, color: '#2563eb' },
      areaStyle: { color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [{ offset: 0, color: 'rgba(37, 99, 235, 0.1)' }, { offset: 1, color: 'transparent' }]) },
      data: [40, 74, 53, 102, 44, 61, 89, 52, 90, 47, 62, 80]
    }]
  });

  charts = [monthChart, convertChart, statusChart, trendChart];
};

onMounted(() => {
  initCharts();
  window.addEventListener('resize', () => charts.forEach(c => c.resize()));
});
</script>