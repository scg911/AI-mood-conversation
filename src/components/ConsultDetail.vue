<script setup>
import { ref, watch } from 'vue'
import { getConsultDetail } from '@/api/article'
const props = defineProps({
  dialogVisible: {
    type: Boolean,
    default: false,
  },
})
const emit = defineEmits(['update:dialogVisible'])
const dialogVis = ref(props.dialogVisible)

// 监听props变化
watch(
  () => props.dialogVisible,
  (newValue) => {
    dialogVis.value = newValue
  },
)

// // 监听内部值变化，通知父组件
// watch(dialogVis, (newValue) => {
//   emit('update:dialogVisible', newValue)
// })
const detailInfo = ref({
  userNickname: '',
  startedAt: '',
  messageCount: '',
})
const msgList = ref([])
const handleClose = () => {
  dialogVis.value = false
  emit('update:dialogVisible', false)
}
const showDetail = async (row) => {
  const res = await getConsultDetail(row.id)
  detailInfo.value.userNickname = row.userNickname
  detailInfo.value.startedAt = row.startedAt
  detailInfo.value.messageCount = row.messageCount
  msgList.value = res.data.data
  console.log(msgList.value)
  // console.log(row)
}
defineExpose({
  showDetail,
})
</script>
<template>
  <el-dialog width="950px" v-model="dialogVis" title="咨询会话列表" :before-close="handleClose">
    <div class="winHeard">
      <p>
        <span>用户：</span><span>{{ detailInfo.userNickname }}</span>
      </p>
      <p>
        <span>开始时间：</span><span>{{ detailInfo.startedAt }}</span>
      </p>
      <p>
        <span>消息数：</span><span>{{ detailInfo.messageCount }}条</span>
      </p>
    </div>
    <h4>对话记录</h4>
    <div class="mainMsg">
      <div
        class="message"
        v-for="item in msgList"
        :key="item.id"
        :class="{
          'user-message': item.senderTypeDesc === '用户',
          'ai-message': item.senderTypeDesc === 'AI助手',
        }"
      >
        <div class="msgHead">
          <h5>{{ item.senderTypeDesc }}</h5>
          <span>{{ item.createdAt }}</span>
        </div>
        <p>{{ item.content }}</p>
      </div>
    </div>
    <div class="dialog-footer">
      <el-button @click="handleClose">关闭</el-button>
    </div>
  </el-dialog>
</template>
<style scoped lang="scss">
.winHeard {
  // 透明背景
  background-color: rgba(0, 0, 0, 0.05);
  padding: 10px;
  border-radius: 5px;

  font-weight: 400;
  font-size: 15px;

  p {
    display: flex;
    margin: 5px 0;

    span:first-child {
      width: 80px;
      font-weight: 500;
    }
    span:last-child {
      flex: 1;
    }
  }
}
h4 {
  margin: 15px 0;
}
.mainMsg {
  padding: 15px;
  border-radius: 5px;
  border: 1px solid #e5e5e5;
  background-color: #fff;
  // 添加滚动条
  overflow-y: auto;
  height: 210px;
  margin-bottom: 10px;
  .message {
    padding: 10px;
    border-radius: 5px;
    margin-bottom: 10px;
    .msgHead {
      display: flex;
      justify-content: space-between;
      margin-bottom: 5px;
      h5 {
        font-size: 15px;
      }
      span {
        font-weight: 300;
      }
    }
    &.user-message {
      background-color: rgba(144, 238, 144, 0.2); // 浅绿色背景用于用户消息
    }
    &.ai-message {
      background-color: rgba(173, 216, 230, 0.3); // 浅蓝色背景用于AI消息
    }
  }
}
.dialog-footer {
  display: flex;
  justify-content: flex-end;
}

// 禁用dialog滚动条
// :deep(.el-dialog__body) {
//   overflow: hidden;
// }
</style>
