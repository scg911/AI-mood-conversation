<script setup>
import { onMounted, ref, nextTick } from 'vue'
import { getEmotionList } from '@/api/article'
import { delEmotionData } from '@/api/article'
import MoodDetail from '@/components/MoodDetail.vue'
const moodInfo = ref({
  current: 1,
  size: 10,
  userId: '',
  minMoodScore: '',
  maxMoodScore: '',
  dominantEmotion: '',
})

// 评分范围选项
const scoreOptions = [
  { label: '1-3分（低）', value: '1-3' },
  { label: '4-6分（中）', value: '4-6' },
  { label: '7-10分（高）', value: '7-10' },
]

// 当前选中的评分范围
const selectedScore = ref('')

// 处理评分范围选择
const handleScoreChange = (value) => {
  if (value) {
    const [min, max] = value.split('-')
    moodInfo.value.minMoodScore = min
    moodInfo.value.maxMoodScore = max
  } else {
    moodInfo.value.minMoodScore = ''
    moodInfo.value.maxMoodScore = ''
  }
}
const total = ref(0)
const tableList = ref([])
const getMood = async () => {
  const params = {
    ...moodInfo.value,
    current: moodInfo.value.current.toString(),
    size: moodInfo.value.size.toString(),
  }
  const res = await getEmotionList(params)
  tableList.value = res.data.data.records
  total.value = Number(res.data.data.total) || 0
  // console.log(res)
}

const resetSearch = () => {
  moodInfo.value.userId = ''
  moodInfo.value.minMoodScore = ''
  moodInfo.value.maxMoodScore = ''
  selectedScore.value = ''
}
const delMood = async (row) => {
  await ElMessageBox.confirm('您确定要删除吗?', '温馨提示', {
    confirmButtonText: '确认',
    cancelButtonText: '取消',
    type: 'warning',
  })
    .then(async () => {
      await delEmotionData(row.id)
      getMood()
    })
    .catch(() => {})
}
const dialogVisible = ref(false)
const detailRef = ref()
const moodDetail = async (row) => {
  dialogVisible.value = true
  await nextTick() // 确保组件渲染完成
  if (detailRef.value) {
    detailRef.value.showDetail(row)
  }
}
const changePage = (val) => {
  moodInfo.value.current = val
  getMood()
}
onMounted(() => {
  getMood()
})
</script>
<template>
  <div class="main">
    <el-form class="search">
      <el-form-item label="用户ID">
        <el-input v-model="moodInfo.userId" style="width: 240px" placeholder="请输入用户ID" />
      </el-form-item>
      <el-form-item label="情绪评分">
        <el-select
          v-model="selectedScore"
          @change="handleScoreChange"
          placeholder="选择评分范围"
          style="width: 240px"
        >
          <el-option
            v-for="option in scoreOptions"
            :key="option.value"
            :label="option.label"
            :value="option.value"
          />
        </el-select>
      </el-form-item>
    </el-form>
    <div class="btn">
      <el-button type="primary" @click="getMood">查询</el-button>
      <el-button @click="resetSearch">重置</el-button>
    </div>
    <el-table :data="tableList" stripe style="width: 100%">
      <el-table-column prop="id" label="ID" width="50" />
      <el-table-column label="会话ID">
        <template #default="scope">
          <div class="avatar">{{ scope.row.username }}</div>
        </template>
      </el-table-column>
      <el-table-column prop="diaryDate" label="记录日期" width="100" />
      <el-table-column label="情绪评分" width="250">
        <template #default="scope">
          <div><el-rate disabled v-model="scope.row.moodScore" :max="10" size="large" /></div>
        </template>
      </el-table-column>
      <el-table-column label="生活指标">
        <template #default="scope">
          <div>
            <p>睡眠:{{ scope.row.sleepQuality }}/5</p>
            <p>压力:{{ scope.row.stressLevel }}/5</p>
          </div>
        </template>
      </el-table-column>
      <el-table-column prop="emotionTriggers" label="情绪触发因素" width="195" />
      <el-table-column prop="diaryContent" label="日记内容" width="195" />
      <el-table-column label="操作" width="160">
        <template #default="scope">
          <div>
            <el-button @click="moodDetail(scope.row)" type="primary" text>详情</el-button>
            <el-button @click="delMood(scope.row)" type="danger" text>删除</el-button>
          </div>
        </template>
      </el-table-column>
    </el-table>
    <el-pagination
      class="page"
      @current-change="changePage"
      v-model:current-page="moodInfo.current"
      layout="prev, pager, next"
      :total="total"
    />
  </div>
  <MoodDetail ref="detailRef" v-model:dialogVisible="dialogVisible"></MoodDetail>
</template>
<style scoped lang="scss">
.main {
  height: 100%;
  padding: 20px 15px 10px;
  background-color: #fff;
  box-sizing: border-box;
  overflow: auto;
  .search {
    display: flex;
    justify-content: flex-start;
    gap: 20px;
  }
  .btn {
    margin-bottom: 20px;
  }
  .avatar {
    width: 50px;
    height: 50px;
    border-radius: 50%;
    background-color: #e0e0e0;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 16px;
    color: #666;
  }
  .page {
    display: flex;
    justify-content: center;
    align-items: center;
    margin-top: 25px;
    width: 100%;
  }
}
</style>
