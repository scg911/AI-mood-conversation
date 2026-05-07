<script setup>
import { echartDate } from '@/api/article'
import { onMounted, ref } from 'vue'
import * as echarts from 'echarts'
const url1 = new URL('@/assets/users.png', import.meta.url).href
const url2 = new URL('@/assets/like.png', import.meta.url).href
const url3 = new URL('@/assets/comments.png', import.meta.url).href
const url4 = new URL('@/assets/smile.png', import.meta.url).href
const userMsg = ref('')
const dataAI = ref('')
const getEchartDate = async () => {
  const res = await echartDate()
  dataAI.value = res.data.data
  userMsg.value = res.data.data.systemOverview
  console.log(dataAI.value)
  initCharts()
}
// 情绪趋势
let emotionChart = null
const emotionChartRef = ref(null)
// 初始化图表
const initCharts = () => {
  initEmotionChart()
  initConsultChart()
  initUserActiveChart()
}
const initEmotionChart = () => {
  if (!emotionChartRef.value) return
  // 销毁现有图表
  if (emotionChart) {
    emotionChart.dispose()
  }
  // 创建echarts实例
  emotionChart = echarts.init(emotionChartRef.value)
  // 获取情绪趋势的数据
  const emotionTrend = dataAI.value.emotionTrend
  // 配置
  const option = {
    title: {
      text: '情绪趋势分析',
      textStyle: {
        color: '#2d3436',
        fontSize: 16,
        fontWeight: 600,
      },
      left: 'center',
      top: 10,
    },
    // 鼠标经过提示框
    tooltip: {
      trigger: 'axis', // 轴触发
      borderColor: '#fab1a0',
      borderWidth: 1,
      textStyle: {
        color: '#2d3436',
      },
    },
    // 表头折线代表的数据
    legend: {
      data: ['平均情绪评分表', '记录数量'],
      top: 40,
    },
    // x轴
    xAxis: {
      type: 'category',
      data: emotionTrend.map((item) => item.date),
      axisLine: {
        lineStyle: {
          color: '#2d3436',
        },
      },
    },
    // y轴
    yAxis: [
      {
        type: 'value',
        name: '情绪评分',
        position: 'left',
        axisLine: {
          lineStyle: {
            color: '#2d3436',
          },
        },
      },
      {
        type: 'value',
        name: '记录数量',
        position: 'right',
        axisLine: {
          lineStyle: {
            color: '#2d3436',
          },
        },
      },
    ],
    // 折线图
    series: [
      {
        name: '平均情绪评分表',
        type: 'line',
        data: emotionTrend.map((item) => item.avgMoodScore),
        smooth: true,
        lineStyle: {
          width: 3,
          color: '#faebaf',
        },
        itemStyle: {
          color: '#faebaf',
        },
      },
      {
        name: '记录数量',
        type: 'line',
        data: emotionTrend.map((item) => item.recordCount),
        smooth: true,
        lineStyle: {
          width: 3,
          color: '#eeb5a3',
        },
        itemStyle: {
          color: '#eeb5a3',
        },
      },
    ],
    // 控制容器的位置和大小
    grid: {
      top: 80,
      bottom: '3%',
      left: '3%',
      right: '3%',
    },
  }
  emotionChart.setOption(option)
}
// 咨询会话统计
let consultChart = null
const consultChartRef = ref(null)
// 初始化图表
const initConsultChart = () => {
  if (!consultChartRef.value) return
  // 销毁现有图表
  if (consultChart) {
    consultChart.dispose()
  }
  // 创建echarts实例
  consultChart = echarts.init(consultChartRef.value)
  const consultationStats = dataAI.value.consultationStats.dailyTrend
  const option = {
    title: {
      text: '咨询活动统计',
      textStyle: {
        color: '#2d3436',
        fontSize: 16,
        fontWeight: 600,
      },
      left: 'center',
      top: 10,
    },
    tooltip: {
      trigger: 'axis',
      backgroundColor: 'rgba(255, 255, 255, 0.95)',
      borderColor: '#fab1a0',
      borderWidth: 1,
      textStyle: {
        color: '#2d3436',
      },
    },
    legend: {
      data: ['会话数量', '参与用户数'],
      top: 40,
      textStyle: {
        color: '#636e72',
      },
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      top: 80,
      containLabel: true,
    },
    xAxis: {
      type: 'category',
      data: consultationStats.map((item) => item.date),
      axisLine: {
        lineStyle: {
          color: 'rgba(244, 162, 97, 0.3)',
        },
      },
      axisLabel: {
        color: '#636e72',
      },
    },
    yAxis: {
      type: 'value',
      axisLabel: {
        color: '#636e72',
      },
      axisLine: {
        lineStyle: {
          color: 'rgba(244, 162, 97, 0.3)',
        },
      },
      splitLine: {
        lineStyle: {
          color: 'rgba(244, 162, 97, 0.1)',
        },
      },
    },
    series: [
      {
        name: '会话数量',
        type: 'bar',
        data: consultationStats.map((item) => item.sessionCount),
        itemStyle: {
          color: {
            type: 'linear',
            x: 0,
            y: 0,
            x2: 0,
            y2: 1,
            colorStops: [
              { offset: 0, color: '#74b9ff' },
              { offset: 1, color: '#0984e3' },
            ],
          },
        },
        barWidth: '40%',
      },
      {
        name: '参与用户数',
        type: 'bar',
        data: consultationStats.map((item) => item.userCount),
        itemStyle: {
          color: {
            type: 'linear',
            x: 0,
            y: 0,
            x2: 0,
            y2: 1,
            colorStops: [
              { offset: 0, color: '#fdcb6e' },
              { offset: 1, color: '#f39c12' },
            ],
          },
        },
        barWidth: '40%',
      },
    ],
  }
  consultChart.setOption(option)
}
// 用户活跃趋势图
let acrtiveChart = null
const userActivityRef = ref(null)
const initUserActiveChart = () => {
  if (!userActivityRef.value) return
  if (acrtiveChart) {
    acrtiveChart.dispose()
  }
  acrtiveChart = echarts.init(userActivityRef.value)
  const userActivity = dataAI.value.userActivity
  const option = {
    title: {
      text: '用户活跃度趋势',
      textStyle: {
        fontSize: 16,
        fontWeight: 600,
        color: '#2d3436',
      },
      left: 'center',
      top: 10,
    },
    tooltip: {
      trigger: 'axis',
      backgroundColor: 'rgba(255, 255, 255, 0.95)',
      borderColor: '#fab1a0',
      borderWidth: 1,
      textStyle: {
        color: '#2d3436',
      },
    },
    legend: {
      data: ['活跃用户', '新增用户', '日记用户', '咨询用户'],
      top: 40,
      textStyle: {
        color: '#636e72',
      },
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      top: 80,
      containLabel: true,
    },
    xAxis: {
      type: 'category',
      data: userActivity.map((item) => item.date),
      axisLine: {
        lineStyle: {
          color: 'rgba(244, 162, 97, 0.3)',
        },
      },
      axisLabel: {
        color: '#636e72',
      },
    },
    yAxis: {
      type: 'value',
      axisLabel: {
        color: '#636e72',
      },
      axisLine: {
        lineStyle: {
          color: 'rgba(244, 162, 97, 0.3)',
        },
      },
      splitLine: {
        lineStyle: {
          color: 'rgba(244, 162, 97, 0.1)',
        },
      },
    },
    series: [
      {
        name: '活跃用户',
        type: 'line',
        data: userActivity.map((item) => item.activeUsers),
        smooth: true,
        lineStyle: {
          width: 3,
          color: '#a29bfe',
        },
        itemStyle: {
          color: '#a29bfe',
        },
        areaStyle: {
          color: {
            type: 'linear',
            x: 0,
            y: 0,
            x2: 0,
            y2: 1,
            colorStops: [
              { offset: 0, color: 'rgba(162, 155, 254, 0.4)' },
              { offset: 1, color: 'rgba(162, 155, 254, 0.1)' },
            ],
          },
        },
      },
      {
        name: '新增用户',
        type: 'line',
        data: userActivity.map((item) => item.newUsers),
        smooth: true,
        lineStyle: {
          width: 3,
          color: '#fdcb6e',
        },
        itemStyle: {
          color: '#fdcb6e',
        },
      },
      {
        name: '日记用户',
        type: 'line',
        data: userActivity.map((item) => item.diaryUsers),
        smooth: true,
        lineStyle: {
          width: 3,
          color: '#00b894',
        },
        itemStyle: {
          color: '#00b894',
        },
      },
      {
        name: '咨询用户',
        type: 'line',
        data: userActivity.map((item) => item.consultationUsers),
        smooth: true,
        lineStyle: {
          width: 3,
          color: '#fab1a0',
        },
        itemStyle: {
          color: '#fab1a0',
        },
      },
    ],
  }
  acrtiveChart.setOption(option)
}
onMounted(() => {
  getEchartDate()
})
</script>
<template>
  <div class="main">
    <el-row :gutter="20" style="height: 100px" class="mHeader">
      <el-col :span="6" class="box1">
        <div class="url1" style="width: 60px; height: 60px">
          <el-image :src="url1" style="width: 40px; height: 40px" />
        </div>
        <div class="pStyle">
          <p class="title">总用户数</p>
          <p class="numData">{{ userMsg.totalUsers }}</p>
          <p class="word">活跃用户：{{ userMsg.activeUsers }}</p>
        </div>
      </el-col>
      <el-col :span="6" class="box1">
        <div class="url2" style="width: 60px; height: 60px">
          <el-image :src="url2" style="width: 40px; height: 40px" />
        </div>
        <div class="pStyle">
          <p class="title">情绪日志</p>
          <p class="numData">{{ userMsg.totalDiaries }}</p>
          <p class="word">今日新增：{{ userMsg.todayNewDiaries }}</p>
        </div>
      </el-col>
      <el-col :span="6" class="box1">
        <div class="url3" style="width: 60px; height: 60px">
          <el-image :src="url3" style="width: 40px; height: 40px" />
        </div>
        <div class="pStyle">
          <p class="title">咨询会话</p>
          <p class="numData">{{ userMsg.totalSessions }}</p>
          <p class="word">今日新增：{{ userMsg.todayNewSessions }}</p>
        </div>
      </el-col>
      <el-col :span="6" class="box1">
        <div class="url4" style="width: 60px; height: 60px">
          <el-image :src="url4" style="width: 40px; height: 40px" />
        </div>
        <div class="pStyle">
          <p class="title">平均情绪</p>
          <p class="numData">{{ userMsg.avgMoodScore }}/10</p>
          <p class="word">情绪健康指南</p>
        </div>
      </el-col>
    </el-row>
    <el-row style="margin-top: 20px" :gutter="20">
      <el-col :span="12">
        <el-card style="width: 100%">
          <template #header>
            <span>情绪趋势分析</span>
          </template>
          <div>
            <div ref="emotionChartRef" style="width: 100%; height: 300px"></div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card style="width: 100%">
          <template #header>
            <span>咨询会话统计</span>
          </template>
          <div>
            <div class="titleHeader">
              <div>
                <p class="title">总会话数</p>
                <p v-if="dataAI?.consultationStats" class="numData">
                  {{ dataAI.consultationStats.totalSessions }}
                </p>
              </div>
              <div>
                <p class="title">平均时长</p>
                <p v-if="dataAI?.consultationStats" class="numData">
                  {{ dataAI.consultationStats.avgDurationMinutes }}
                </p>
              </div>
              <div>
                <p class="title">活跃用户</p>
                <p class="numData">{{ userMsg.activeUsers }}</p>
              </div>
            </div>
            <div ref="consultChartRef" style="width: 100%; height: 250px"></div>
          </div>
        </el-card>
      </el-col>
    </el-row>
    <el-row style="margin-top: 20px" :gutter="20">
      <el-col>
        <el-card style="width: 100%">
          <template #header>
            <span>用户活跃趋势</span>
          </template>
          <div>
            <div ref="userActivityRef" style="width: 100%; height: 300px"></div>
          </div>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>
<style scoped lang="scss">
.main {
  height: 100%;
  padding: 20px 15px 10px;
  background-color: #fff;
  box-sizing: border-box;
  overflow: auto;
  .mHeader {
    .box1 {
      display: flex;
      align-items: center;
      justify-content: flex-start;
      .url1 {
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        border-radius: 10px;
        display: flex;
        align-items: center;
        justify-content: center;
        margin-right: 10px;
      }
      .url2 {
        background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
        border-radius: 10px;
        display: flex;
        align-items: center;
        justify-content: center;
        margin-right: 10px;
      }
      .url3 {
        background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
        border-radius: 10px;
        display: flex;
        align-items: center;
        justify-content: center;
        margin-right: 10px;
      }
      .url4 {
        background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%);
        border-radius: 10px;
        display: flex;
        align-items: center;
        justify-content: center;
        margin-right: 10px;
      }
      .pStyle {
        .title {
          font-weight: 300;
          font-size: 14px;
          color: #999;
        }
        .word {
          font-weight: 300;
          font-size: 12px;
          color: #999;
        }
      }
    }
  }
  .titleHeader {
    width: 100%;
    height: 50px;
    display: flex;
    justify-content: space-around;
    align-items: center;
    .title {
      font-weight: 400;
      font-size: 12px;
      color: #999;
    }
    .numData {
      font-weight: 600;
      font-size: 16px;
      text-align: center;
    }
  }
}
</style>
