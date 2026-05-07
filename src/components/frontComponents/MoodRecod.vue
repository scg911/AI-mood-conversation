<script setup>
import { ref } from 'vue'
import dayjs from 'dayjs'
import { submitMoodInfo } from '@/api/frontUser'
const emotionData = ref({
  diaryDate: '',
  moodScore: null,
  dominantEmotion: '',
  emotionTriggers: '',
  diaryContent: '',
  sleepQuality: null,
  stressLevel: null,
})
const emotionStatus = [
  '绝望崩溃',
  '消沉抑郁',
  '焦虑烦躁',
  '低落不悦',
  '平静淡然',
  '轻松惬意',
  '愉悦舒心',
  '欢欣满足',
  '兴奋欣喜',
  '极致幸福',
]
const emotionOption = [
  { name: '开心', img: new URL('@/assets/开心.png', import.meta.url).href },
  { name: '平静', img: new URL('@/assets/平静.png', import.meta.url).href },
  { name: '焦虑', img: new URL('@/assets/焦虑.png', import.meta.url).href },
  { name: '悲伤', img: new URL('@/assets/悲伤.png', import.meta.url).href },
  { name: '兴奋', img: new URL('@/assets/兴奋.png', import.meta.url).href },
  { name: '疲惫', img: new URL('@/assets/疲惫.png', import.meta.url).href },
  { name: '惊讶', img: new URL('@/assets/惊讶.png', import.meta.url).href },
  { name: '困惑', img: new URL('@/assets/困惑.png', import.meta.url).href },
]
const url = new URL('@/assets/like.png', import.meta.url).href
const resetEmotionData = () => {
  emotionData.value = {
    diaryDate: '',
    moodScore: null,
    dominantEmotion: '',
    emotionTriggers: '',
    diaryContent: '',
    sleepQuality: null,
    stressLevel: null,
  }
}
const submitEmotionData = async () => {
  emotionData.value.diaryDate = dayjs().format('YYYY-MM-DD')
  const res = await submitMoodInfo(emotionData.value)
  if (res.data.success) {
    ElMessage.success('提交成功')
    resetEmotionData()
  } else {
    ElMessage.error(res.data.message || '提交失败')
  }
  // console.log(res)
  // console.log(emotionData.value)
}
</script>
<template>
  <div class="header">
    <img :src="url" alt="" />
    <p>情绪日记</p>
  </div>
  <div class="content">
    <div class="rate">
      <h3>今日情绪评分</h3>
      <p>您今天的整体情绪状态如何？（1-10分）</p>
      <el-rate
        v-model="emotionData.moodScore"
        size="large"
        :max="10"
        :texts="emotionStatus"
        show-text
      />
    </div>
    <div class="emotion">
      <h3>主要情绪</h3>
      <div class="grid-emotion">
        <div
          class="e-box"
          v-for="item in emotionOption"
          :key="item.name"
          @click="emotionData.dominantEmotion = item.name"
          :class="{ active: item.name === emotionData.dominantEmotion }"
        >
          <img :src="item.img" alt="" />
          <p>{{ item.name }}</p>
        </div>
      </div>
    </div>
    <el-form :model="emotionData" class="from" label-position="top">
      <h3>详细记录</h3>
      <el-form-item label="情绪触发因素" prop="emotionTriggers">
        <el-input
          v-model="emotionData.emotionTriggers"
          style="width: 100%"
          placeholder="今天什么事情影响了您的情绪？"
          type="textarea"
          show-word-limit
          :maxlength="1000"
          :autosize="{ minRows: 3, maxRows: 3 }"
        />
      </el-form-item>
      <el-form-item label="今日感想" prop="diaryContent">
        <el-input
          v-model="emotionData.diaryContent"
          style="width: 100%"
          placeholder="写下您今天的想法，感受或发生的有趣事情"
          type="textarea"
          show-word-limit
          :maxlength="2000"
          :autosize="{ minRows: 4, maxRows: 4 }"
        />
      </el-form-item>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="睡眠质量" prop="sleepQuality">
            <el-select v-model="emotionData.sleepQuality" placeholder="请选择" style="width: 100%">
              <el-option label="很差" :value="1" />
              <el-option label="较差" :value="2" />
              <el-option label="一般" :value="3" />
              <el-option label="良好" :value="4" />
              <el-option label="优秀" :value="5" />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="压力水平" prop="stressLevel">
            <el-select v-model="emotionData.stressLevel" placeholder="请选择" style="width: 100%">
              <el-option label="很低" :value="1" />
              <el-option label="较低" :value="2" />
              <el-option label="中等" :value="3" />
              <el-option label="较高" :value="4" />
              <el-option label="很高" :value="5" />
            </el-select>
          </el-form-item>
        </el-col>
      </el-row>
      <el-button @click="resetEmotionData">重置</el-button>
      <el-button @click="submitEmotionData" type="primary">提交记录</el-button>
    </el-form>
  </div>
</template>
<style lang="scss" scoped>
.header {
  display: flex;
  align-items: center;
  justify-content: flex-start;
  height: 100px;
  background: linear-gradient(135deg, #7ed321 0%, #f5a623 100%);
  img {
    margin-left: 20px;
    margin-right: 10px;
    width: 35px;
    height: 35px;
  }
  p {
    font-size: 25px;
    font-weight: 700;
    color: #fff;
  }
}
.content {
  .rate {
    margin: 20px auto;
    padding: 20px;
    width: 800px;
    background: #fff;
    h3 {
      margin-bottom: 20px;
      font-size: 20px;
      font-weight: 700;
    }
    p {
      // 浅灰色深一点
      color: #888;
      font-size: 14px;
      margin-bottom: 10px;
      font-weight: 400;
    }
  }
  .emotion {
    margin: 20px auto;
    padding: 20px;
    width: 800px;
    background: #fff;
    h3 {
      margin-bottom: 20px;
      font-size: 20px;
      font-weight: 700;
    }
    .grid-emotion {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      grid-template-rows: repeat(2, 1fr);
      gap: 10px;
      .e-box {
        border: 1px solid #ccc;
        border-radius: 10px;
        height: 110px;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        transition: all 0.3s ease;

        &:hover {
          border: 1px solid #7ed321;
          transform: translateY(-2px);
        }

        &.active {
          border: 1px solid #7ed321;
          background-color: rgba(126, 211, 33, 0.1);
        }
        img {
          width: 60px;
          height: 60px;
          margin-bottom: 10px;
        }
      }
    }
  }
  .from {
    margin: 20px auto;
    padding: 20px;
    width: 800px;
    background-color: #fff;
    h3 {
      margin-bottom: 20px;
      font-size: 20px;
      font-weight: 700;
    }
  }
}
</style>
