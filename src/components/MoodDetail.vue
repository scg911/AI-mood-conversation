<script setup>
import { ref, watch } from 'vue'
const props = defineProps({
  dialogVisible: {
    type: Boolean,
    default: false,
  },
})
const dialogVis = ref(props.dialogVisible)
const emit = defineEmits(['update:dialogVisible'])

// 监听props变化
watch(
  () => props.dialogVisible,
  (newValue) => {
    dialogVis.value = newValue
  },
)

// 监听内部值变化，通知父组件
// watch(
//   dialogVis,
//   (newValue) => {
//     emit('update:dialogVisible', newValue)
//   },
// )

const handleClose = () => {
  dialogVis.value = false
  emit('update:dialogVisible', false)
}
const moodDetail = ref({})
const aiDate = ref('')
const showDetail = (row) => {
  moodDetail.value = row
  aiDate.value = JSON.parse(row.aiEmotionAnalysis)
  console.log(aiDate.value)
}
const getAiEmotionTagType = (emotion) => {
  const emotionTagMap = {
    快乐: 'success',
    平静: 'success',
    兴奋: 'warning',
    满足: 'success',
    愤怒: 'danger',
    悲伤: 'info',
    焦虑: 'warning',
    恐惧: 'danger',
    沮丧: 'info',
    压力: 'warning',
  }
  return emotionTagMap[emotion] || 'info'
}

const getEmotionScoreColor = (score) => {
  if (score >= 80) return '#f56c6c'
  if (score >= 60) return '#e6a23c'
  if (score >= 40) return '#909399'
  return '#67c23a'
}

const getRiskLevelTagType = (riskLevel) => {
  const riskTagMap = {
    0: 'success',
    1: 'info',
    2: 'warning',
    3: 'danger',
  }
  return riskTagMap[riskLevel] || 'info'
}
defineExpose({
  showDetail,
})
</script>
<template>
  <el-dialog v-model="dialogVis" title="情绪日志详情" :before-close="handleClose">
    <el-descriptions title="用户信息" border :column="2">
      <el-descriptions-item label="用户名" label-align="left" align="left">
        {{ moodDetail.username }}
      </el-descriptions-item>
      <el-descriptions-item label="昵称" label-align="left" align="left">
        {{ moodDetail.nickname }}
      </el-descriptions-item>
      <el-descriptions-item label="用户ID" label-align="left" align="left">
        {{ moodDetail.userId }}
      </el-descriptions-item>
      <el-descriptions-item label="记录日期" label-align="left" align="left">
        {{ moodDetail.diaryDate }}
      </el-descriptions-item>
    </el-descriptions>
    <el-descriptions title="情绪状态" border :column="2">
      <el-descriptions-item label="情绪评分" label-align="left" align="left">
        <el-rate
          disabled
          v-model="moodDetail.moodScore"
          score-template="{moodDetail.moodScore}"
          :max="10"
          size="large"
        />
      </el-descriptions-item>
      <el-descriptions-item label="主要情绪" label-align="left" align="left">
        <el-tag :type="getAiEmotionTagType(moodDetail.dominantEmotion)">
          {{ moodDetail.dominantEmotion }}</el-tag
        >
      </el-descriptions-item>
      <el-descriptions-item label="睡眠质量" label-align="left" align="left">
        {{ moodDetail.sleepQuality }}/5
      </el-descriptions-item>
      <el-descriptions-item label="压力水平" label-align="left" align="left">
        {{ moodDetail.stressLevel }}/5
      </el-descriptions-item>
    </el-descriptions>
    <el-descriptions title="情绪状态" border :column="1">
      <el-descriptions-item label="情绪触发因素" label-align="left" align="left">
        {{ moodDetail.emotionTriggers || '无' }}
      </el-descriptions-item>
      <el-descriptions-item label="日记内容" label-align="left" align="left">
        {{ moodDetail.diaryContent || '无' }}
      </el-descriptions-item>
    </el-descriptions>
    <el-descriptions
      title="AI情绪分析结果"
      border
      :column="2"
      v-if="moodDetail.hasAiEmotionAnalysis"
    >
      <el-descriptions-item label="主要情绪" label-align="left" align="left">
        <el-tag :type="getAiEmotionTagType(aiDate.label)">{{ aiDate.label }}</el-tag>
      </el-descriptions-item>
      <el-descriptions-item label="情绪强度" label-align="left" align="left">
        <el-progress
          :percentage="aiDate.emotionScore"
          :color="getEmotionScoreColor(aiDate.emotionScore)"
        />
      </el-descriptions-item>
      <el-descriptions-item label="风险等级" label-align="left" align="left">
        <el-tag :type="getRiskLevelTagType(aiDate.riskLevel)">{{ aiDate.riskLevel }}</el-tag>
      </el-descriptions-item>
      <el-descriptions-item label="情绪性质" label-align="left" align="left">
        <el-tag :type="aiDate.isNegative ? 'danger' : 'primary'">{{
          aiDate.isNegative ? '负面情绪' : '正面情绪'
        }}</el-tag>
      </el-descriptions-item>
    </el-descriptions>
    <el-descriptions border :column="1" direction="vertical" style="margin-top: 20px">
      <el-descriptions-item label="专业建议" label-align="left" align="left">
        {{ aiDate.suggestion || '无' }}
      </el-descriptions-item>
      <el-descriptions-item label="风险描述" label-align="left" align="left">
        {{ aiDate.riskDescription || '无' }}
      </el-descriptions-item>
      <el-descriptions-item label="改善建议" label-align="left" align="left">
        <ul>
          <li v-for="(item, index) in aiDate.improvementSuggestions" :key="index">{{ item }}</li>
        </ul>
      </el-descriptions-item>
    </el-descriptions>
    <div style="margin-top: 20px">分析时间：{{ aiDate.timestamp }}</div>
    <el-descriptions title="时间信息" border :column="2" style="margin-top: 20px">
      <el-descriptions-item label="创建时间" label-align="left" align="left">
        {{ moodDetail.createdAt }}
      </el-descriptions-item>
      <el-descriptions-item label="更新时间" label-align="left" align="left">
        {{ moodDetail.aiAnalysisUpdatedAt }}
      </el-descriptions-item>
    </el-descriptions>
  </el-dialog>
</template>
