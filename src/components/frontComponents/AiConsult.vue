<script setup>
import { ref, onMounted } from 'vue'
import dayjs from 'dayjs'
import {
  createConversation,
  getConversationList,
  delConsultSession,
  getMessageList,
  getAIAnalysisData,
} from '@/api/frontUser'
import MarkdownRenderer from './MarkdownRenderer.vue'
import { fetchEventSource } from '@microsoft/fetch-event-source'
import { useUserStore } from '@/stores'
import { ElMessage } from 'element-plus'
const userStore = useUserStore()
const url = new URL('@/assets/robot-fill.png', import.meta.url).href
const url1 = new URL('@/assets/like.png', import.meta.url).href
const url2 = new URL('@/assets/users.png', import.meta.url).href
const userSendMsg = ref('')
//判断ai是否处于回复中
const isSending = ref(false)
const sessionList = ref([])
// 获取历史消息列表
const getSessionList = async () => {
  const res = await getConversationList({
    pageNum: 1,
    pageSize: 10,
  })
  sessionList.value = res.data.data.records
  // console.log(sessionList.value)
}
const messageList = ref([])
// 获取当前对话信息列表
const getDialogueList = async (item) => {
  const res = await getMessageList(item.id)
  messageList.value = res.data.data
  // console.log(messageList.value)
  aiAnalysisData(item.id)
  // 更新当前点击会话对象数据
  const sessionData = {
    sessionId: 'session_' + item.id,
    status: 'ACCTIVE',
    sessionTitle: item.sessionTitle,
  }
  newConversation.value = sessionData
}
// 对用户的输入信息进行处理
const formatMessageContent = (content) => {
  return content.replace(/\n/g, '<br>')
}
const handleKeydown = (e) => {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault()
    sendMessage()
  }
}
const delSession = async (id) => {
  await ElMessageBox.confirm('您确定要删除吗?', '温馨提示', {
    confirmButtonText: '确认',
    cancelButtonText: '取消',
    type: 'warning',
  })
    .then(async () => {
      await delConsultSession(id)
      getSessionList()
    })
    .catch(() => {})
}
const analysisData = ref({})
const aiAnalysisData = async (sessionId) => {
  const id = sessionId.toString().startsWith('session_') ? sessionId : `session_${sessionId}`
  const res = await getAIAnalysisData(id)
  analysisData.value = res.data.data
  console.log(analysisData.value)
}
const isActive = (score) => {
  if (score >= 61) {
    return 3
  }
  if (score >= 31) {
    return 2
  }
  return 1
}
const isRiskLevel = (level) => {
  switch (level) {
    case 0:
      return '正常'
    case 1:
      return '关注'
    case 2:
      return '预警'
    case 3:
      return '危机'
    default:
      return '未知风险'
  }
}
// 定义一个当前会话的对象
const newConversation = ref(null)
// 创建一个新的会话,在用户第一进入页面时创建,点击新建时创建新会话
const createNewConversation = () => {
  // 创建新会话数据对象
  const newConversationData = {
    sessionId: `temp_${Date.now()}`, //新会话的时间戳生成的临时id
    status: 'TEMP', //新会话的临时状态,创建成功后被后台返回的数据替换
    sessionTitle: '新对话', //新会话的临时标题
  }
  newConversation.value = newConversationData
  messageList.value = [] // 清空消息列表
  userSendMsg.value = '' // 清空输入框
}
const sendMessage = () => {
  if (!userSendMsg.value.trim()) return
  const initialMessage = userSendMsg.value.trim()
  userSendMsg.value = ''
  // 如果是临时对话就要创建一个新对话
  if (newConversation.value.status === 'TEMP') {
    getNewConversation(initialMessage)
  } else {
    // 继续现有对话
    messageList.value.push({
      id: Date.now(),
      senderType: 1,
      content: initialMessage,
      createdAt: dayjs().format('YYYY-MM-DD HH:mm:ss'),
    })
    // 调用流式接口继续对话
    satrtAIResponse(newConversation.value.sessionId, initialMessage)
  }
}
// 调用后台接口创建一个新的对话
const getNewConversation = async (initialMessage) => {
  const params = {
    initialMessage: initialMessage,
  }
  if (newConversation.value.sessionTitle === '新对话') {
    params.sessionTitle = `宁渡AI助手 - ${new Date().toLocaleString()}`
  } else {
    params.sessionTitle = newConversation.value.sessionTitle
  }
  // 调用接口
  // console.log(params)

  const res = await createConversation(params)
  const newParams = {
    sessionId: res.data.data.sessionId,
    status: res.data.data.status,
    sessionTitle: params.sessionTitle,
  }
  // console.log(res)
  if (newConversation.value.status === 'TEMP') {
    // 如果是临时会话，就更新为正式会话
    Object.assign(newConversation.value, newParams)
  } else {
    // 否则就创建一个新的会话
    newConversation.value = newParams
  }
  // 更新历史列表
  getSessionList()
  // 添加初始用户消息
  messageList.value.push({
    id: Date.now(),
    senderType: 1,
    content: initialMessage,
    createdAt: dayjs().format('YYYY-MM-DD HH:mm:ss'),
  })
  // 开始流式对话效果
  satrtAIResponse(newConversation.value.sessionId, initialMessage)
}
const satrtAIResponse = (sessionId, userMessage) => {
  isSending.value = true
  // 创建一个假的AI消息数据来进行占位
  const aiMessage = {
    id: `ai_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    senderType: 2,
    content: '',
    createdAt: dayjs().format('YYYY-MM-DD HH:mm:ss'),
  }
  messageList.value.push(aiMessage)
  // 调用流式接口api,通过fetch
  const ctrl = new AbortController() // 用来终止fetch请求的,会返回一个实例
  fetchEventSource('/api/psychological-chat/stream', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Token: userStore.token,
      Accept: 'text/event-stream',
    },
    body: JSON.stringify({
      sessionId,
      userMessage,
    }),
    signal: ctrl.signal, // 将signal方法给到signal,然后可以使用并终止请求
    // open来监听返回的数据是否是流式的
    onopen: (response) => {
      console.log(response)
      if (response.headers.get('Content-Type') !== 'text/event-stream') {
        ElMessage.error('服务器返回非流式数据')
      }
    },
    // 如果正常返回消息就会在onmessage中
    onmessage: (event) => {
      const raw = event.data.trim() // 对获得的数据进行处理
      if (!raw) return
      // 如果存在数据就赋值
      const eventName = event.event
      // 获取到当前ai的消息
      const aiMessage = messageList.value[messageList.value.length - 1]
      // 判断流式数据终止条件
      if (eventName === 'done') {
        isSending.value = false
        ctrl.abort()
        aiAnalysisData(sessionId)
        return
      }
      // 将流式数据转会字符串
      const payload = JSON.parse(raw)
      const ok = String(payload.code) === '200'
      // 判断数据正常的情况时把数据赋值给message数组
      if (ok && payload.data && payload.data.content) {
        aiMessage.content += payload.data.content
      } else if (!ok) {
        // 错误回复提示
        handleError(payload.message || 'AI回复失败')
      }
    },
    // 异常情况处理
    onerror: (error) => {
      handleError(error || 'AI回复失败')
      throw error
    },
    onclose: () => {
      // 调情绪分析接口处理情绪花园
      aiAnalysisData(sessionId)
    },
  })
}
// 数据错误处理函数
const handleError = (error) => {
  const aiMessage = messageList.value[messageList.value.length - 1]
  if (aiMessage) {
    aiMessage.content = 'AI回复失败,请重试'
  }
  isSending.value = false
  ElMessage.error(error)
}
onMounted(() => {
  getSessionList()
  createNewConversation()
})
</script>
<template>
  <div class="main">
    <div class="main-left">
      <div class="assistant">
        <div class="img-bgc">
          <img :src="url" alt="" />
        </div>
        <h4>宁渡AI助手</h4>
        <div class="online-status">
          <div class="status-dot"></div>
          在线服务中
        </div>
      </div>
      <div class="ai-analysis">
        <h3>情绪花园</h3>
        <div class="analysis-score">
          <div class="score-bgc">
            <p>{{ analysisData.keywords?.[0] ?? '中性' }}</p>
            <p>{{ analysisData.emotionScore || 50 }}</p>
          </div>
          <p class="feel">
            今日感觉<span class="mood-evaluation">{{
              analysisData.isNegative ? '需要关注' : '很不错'
            }}</span>
          </p>
        </div>
        <div class="intensity-dots">
          <div
            v-for="item in 3"
            :key="item"
            class="dot"
            :class="{ active: isActive(analysisData.emotionScore || 50) >= item }"
          ></div>
          <p class="mood-status">{{ isRiskLevel(analysisData.riskLevel) }}</p>
        </div>
        <div class="tips">
          <div class="icon-img">💝</div>
          <div class="tips-text">
            <p class="text-title">给你的小建议</p>
            <p class="text-content">{{ analysisData.suggestion || '可以试着分享更多具体感受' }}</p>
          </div>
        </div>
        <div
          class="cure-todo"
          v-if="
            analysisData.improvementSuggestions && analysisData.improvementSuggestions.length !== 0
          "
        >
          <h3>治愈小行动</h3>
          <div
            class="cure-list"
            v-for="(item, index) in analysisData.improvementSuggestions"
            :key="index"
          >
            <div class="cure-icon-img">✨</div>
            <div class="improvement-suggestions">
              {{ item }}
            </div>
          </div>
        </div>
        <div class="warm-tips" v-if="analysisData.isNegative && analysisData.riskLevel > 1">
          <div class="warm-icon">🤗</div>
          <div class="warm-text">
            <p class="warm-title">温馨提示</p>
            <p class="warm-content">{{ analysisData.riskDescription }}</p>
          </div>
        </div>
      </div>
      <div class="history">
        <h3>会话历史</h3>
        <div class="history-list">
          <div
            @click="getDialogueList(item)"
            class="list-card"
            v-for="item in sessionList"
            :key="item.id"
          >
            <div class="list-left">
              <h5 class="history-title">{{ item.sessionTitle }}</h5>
              <p class="history-time">{{ item.lastMessageTime }}</p>
              <p class="history-content">{{ item.lastMessageContent }}</p>
              <div class="history-count">
                <span
                  ><el-icon><ChatRound /></el-icon>{{ item.messageCount }}</span
                >
                <span
                  ><el-icon><Clock /></el-icon>{{ item.durationMinutes }}分钟</span
                >
              </div>
            </div>
            <el-button
              @click="delSession(item.id)"
              text
              style="padding: 0; background: transparent; border: none"
              ><el-icon><DeleteFilled /></el-icon
            ></el-button>
          </div>
        </div>
      </div>
    </div>
    <div class="main-right">
      <div class="header">
        <div class="header-left">
          <div class="bgc">
            <img :src="url1" alt="" />
          </div>
          <div class="header-text">
            <h3>宁渡AI助手</h3>
            <p>您的贴心AI心理健康助手</p>
          </div>
        </div>
        <div class="header-right" @click="createNewConversation">
          <el-icon><Plus /></el-icon>
        </div>
      </div>
      <div class="content">
        <div v-if="messageList.length === 0" class="AI-info">
          <div class="img-bgc">
            <img :src="url" alt="" />
          </div>
          <div class="AI-msg">
            <p class="message">
              您好！我是小暖，您的AI心理健康助手。很高兴陪伴你，为您提供温暖的心理支持。请告诉我，今天您感觉怎么样？有什么要分享的吗？
            </p>
            <p class="time">刚刚</p>
          </div>
        </div>
        <div v-for="item in messageList" :key="item.id">
          <div v-if="item.senderType === 1" class="user-info">
            <div class="user-msg">
              <p class="user-message" v-html="formatMessageContent(item.content)"></p>
              <p class="user-time">{{ item.createdAt }}</p>
            </div>
            <div class="user-img-bgc">
              <img :src="url2" alt="" />
            </div>
          </div>
          <div v-if="item.senderType === 2" class="AI-info">
            <div class="img-bgc">
              <img :src="url" alt="" />
            </div>
            <div class="AI-msg">
              <!-- ai处于思考中 -->
              <div class="AI-reply-message" v-if="isSending && !item.content">
                <div class="waiting"></div>
                <div class="waiting"></div>
                <div class="waiting"></div>
              </div>
              <!-- ai消息错误 -->
              <p class="message" v-else-if="item.isError">{{ item.content }}</p>
              <!-- ai正常回复 -->
              <MarkdownRenderer
                v-else-if="!item.isError"
                :content="item.content"
                :is-ai-message="true"
                class="message"
              />
              <p class="time">
                {{ isSending && !item.content ? '正在输入中...' : item.createdAt }}
              </p>
            </div>
          </div>
        </div>
      </div>
      <div class="footer">
        <div class="msg">
          <el-input
            v-model="userSendMsg"
            :autosize="{ minRows: 3, maxRows: 3 }"
            type="textarea"
            placeholder="请输入您想要分享的内容"
            maxlength="500"
            show-word-limit
            word-limit-position="outside"
            :disabled="isSending"
            @keydown="handleKeydown"
            clearable
          ></el-input>
          <span>按Enter发送，Shift+Enter换行</span>
        </div>
        <el-button @click="sendMessage" :disabled="!userSendMsg.trim() || userSendMsg.length > 500"
          ><el-icon><Promotion /></el-icon
        ></el-button>
      </div>
    </div>
  </div>
</template>
<style scoped lang="scss">
.main {
  display: flex;
  justify-content: center;
  align-items: stretch;
  margin: 20px auto;
  .main-left {
    flex-shrink: 0;
    margin-right: 20px;
    .assistant {
      padding: 20px;
      border-radius: 10px;
      background: linear-gradient(
        135deg,
        rgba(255, 255, 255, 0.9) 0%,
        rgba(255, 252, 248, 0.95) 100%
      );
      width: 270px;
      display: flex;
      flex-direction: column;
      justify-content: center;
      align-items: center;
      .img-bgc {
        // 圆形背景
        margin-top: 2;
        display: flex;
        justify-content: center;
        align-items: center;
        width: 60px;
        height: 60px;
        border-radius: 50%;
        background: linear-gradient(135deg, #fb923c 0%, #f59e0b 100%);
        img {
          width: 30px;
          height: 30px;
        }
      }
      h4 {
        margin: 13px 0;
        color: #f59e0b;
      }
      .online-status {
        font-size: 12px;
        font-weight: 700;
        color: #059669;
        display: flex;
        align-items: center;
        .status-dot {
          width: 8px;
          height: 8px;
          background: #059669;
          border-radius: 50%;
          margin-right: 8px;
          animation: pulse 2s infinite;
          box-shadow: 0 0 8px rgba(5, 150, 105, 0.4);
        }
      }
    }
    .ai-analysis {
      border-radius: 15px;
      margin-top: 20px;
      padding: 20px;
      width: 270px;
      background: linear-gradient(135deg, #fef9e7 0%, #fcf4e6 50%, #f6f0e8 100%);
      h3 {
        color: #8b4513;
      }
      .analysis-score {
        margin: 15px auto;
        display: flex;
        justify-content: center;
        align-items: center;
        flex-direction: column;
        .score-bgc {
          margin-bottom: 5px;
          height: 75px;
          width: 75px;
          display: flex;
          justify-content: center;
          flex-direction: column;
          align-items: center;
          border-radius: 50%;
          border: 2px solid rgba(255, 255, 255, 0.8);
          background: linear-gradient(135deg, #ff9a9e 0%, #fecfef 50%, #fecfef 100%);
          color: #fff;
        }
        .feel {
          font-weight: 500;
          color: #8b7355;
          font-size: 14px;
          .mood-evaluation {
            margin-left: 20px;
            color: #000;
            font-weight: 700;
            font-size: 16px;
          }
        }
      }
      .intensity-dots {
        display: flex;
        align-items: center;
        justify-content: center;
        margin-bottom: 10px;
        gap: 4px;
        .dot {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background: #e0e0e0;
          transition: all 0.3s ease;
          &.active {
            background: linear-gradient(135deg, #ff9a9e, #fecfef);
            transform: scale(1.2);
            box-shadow: 0 2px 8px rgba(255, 154, 158, 0.4);
          }
        }
        .mood-status {
          margin-left: 5px;
          font-size: 12px;
          color: #8b7355;
          font-weight: 500;
        }
      }
      .tips {
        display: flex;
        align-items: center;
        background: linear-gradient(135deg, rgba(255, 255, 255, 0.95), rgba(255, 255, 255, 0.8));
        border-radius: 15px;
        padding: 10px;
        .icon-img {
          font-size: 20px;
          flex-shrink: 0;
        }
        .tips-text {
          margin-left: 10px;
          .text-title {
            font-weight: 600;
            font-size: 15px;
            color: #8b7355;
            margin-bottom: 5px;
          }
          .text-content {
            font-size: 13px;
            color: #6b5b47;
            font-weight: 500;
          }
        }
      }
      .cure-todo {
        margin-top: 15px;
        h3 {
          text-align: center;
          font-size: 16px;
          margin-bottom: 15px;
        }
        .cure-list {
          background: linear-gradient(135deg, rgba(255, 255, 255, 0.9), rgba(255, 255, 255, 0.7));
          padding: 13px;
          margin-bottom: 10px;
          display: flex;
          border-radius: 15px;
          .cure-icon-img {
            font-size: 16px;
            margin-right: 10px;
          }
          .improvement-suggestions {
            font-size: 14px;
            font-weight: 500;
            color: #6b5b47;
          }
        }
      }
      .warm-tips {
        padding: 15px;
        display: flex;
        margin-top: 5px;
        border-radius: 15px;
        background: linear-gradient(135deg, #fff9e6, #ffeaa7);
        .warm-icon {
          padding-top: 5px;
          font-size: 20px;
        }
        .warm-text {
          margin: 0 auto;
          .warm-title {
            text-align: center;
            font-weight: 700;
            font-size: 15px;
            color: #d4840f;
            margin-bottom: 5px;
          }
          .warm-content {
            color: #b8740c;
            font-size: 16px;
          }
        }
      }
    }
    .history {
      margin-top: 20px;
      background: linear-gradient(
        135deg,
        rgba(255, 255, 255, 0.9) 0%,
        rgba(255, 252, 248, 0.95) 100%
      );
      padding: 20px;
      height: 270px;
      width: 270px;
      overflow: auto;
      scrollbar-width: none;
      -ms-overflow-style: none;
      border-radius: 15px;
      .history-list {
        margin-top: 20px;
        .list-card {
          // 触摸时边框背景变色
          &:hover {
            border: 1px solid;
            background: #e6f0ff;
            border-color: #9bc3f5;
          }
          display: flex;
          justify-content: space-between;
          border-radius: 15px;
          padding: 10px;
          .list-left {
            .history-title {
              color: #252424;
              font-size: 15px;
            }
            .history-time {
              font-size: 12px;
              font-weight: 600;
              color: #7d7d7d;
            }
            .history-content {
              font-size: 14px;
              font-weight: 600;
              margin: 5px 0;
              color: #575555;
            }
            .history-count {
              span {
                font-weight: 500;
                color: #7d7d7d;
                font-size: 12px;
                margin-right: 10px;
                .el-icon {
                  margin-right: 5px;
                }
              }
            }
          }
          .el-button {
            color: red;
            width: 14px;
            height: 14px;
          }
        }
      }
    }
  }
  .main-right {
    flex: 1;
    max-width: 800px;
    display: flex;
    flex-direction: column;
    .header {
      flex-shrink: 0;
      // 上边框圆角
      border-top-left-radius: 15px;
      border-top-right-radius: 15px;
      padding: 20px;
      background: linear-gradient(135deg, #fb923c 0%, #f59e0b 100%);
      display: flex;
      justify-content: space-between;
      align-items: center;
      .header-left {
        display: flex;
        .bgc {
          //
          margin-right: 15px;
          display: flex;
          justify-content: center;
          align-items: center;
          width: 50px;
          height: 50px;
          border-radius: 50%;
          background: rgba(255, 255, 255, 0.3); // 半透明白色
          backdrop-filter: blur(10px); // 模糊效果
          -webkit-backdrop-filter: blur(10px); // Safari 兼容
          img {
            width: 30px;
            height: 30px;
          }
        }
        .header-text {
          h3 {
            color: #fff;
            margin-bottom: 5px;
          }
          p {
            font-size: 14px;
            color: #fff;
          }
        }
      }
      .header-right {
        display: flex;
        justify-content: center;
        align-items: center;
        height: 30px;
        width: 30px;
        background-color: #fff;
        border-radius: 50%;
      }
    }
    .content {
      flex: 1;
      padding: 20px;
      // height: 400px;
      background-color: #fff;
      // 超出隐藏
      overflow-y: auto;
      min-height: 0;
      max-height: 872px;
      scrollbar-width: none;
      -ms-overflow-style: none;
      .AI-info {
        display: flex;
        justify-content: flex-start;
        margin-bottom: 10px;
        .img-bgc {
          flex-shrink: 0; // 头像不被压缩
          margin-right: 10px;
          // 圆形背景
          display: flex;
          justify-content: center;
          align-items: center;
          width: 30px;
          height: 30px;
          border-radius: 50%;
          background: linear-gradient(135deg, #fb923c 0%, #f59e0b 100%);
          img {
            width: 15px;
            height: 15px;
          }
        }
        .AI-msg {
          .AI-reply-message {
            display: inline-flex; // 改成 flex 布局
            align-items: center; // 垂直居中
            gap: 8px; // 小圆点之间的间距
            background-color: #eceaea;
            border-radius: 15px;
            max-width: 70%;
            padding: 10px;
            margin-bottom: 5px;
            height: 20px;
            .waiting {
              // 小圆点
              width: 8px;
              height: 8px;
              background: #ccc;
              border-radius: 50%;
              animation: pulse 1.5s infinite;
              &:nth-child(2) {
                animation-delay: 0.2s;
              }
              &:nth-child(3) {
                animation-delay: 0.4s;
              }
            }
          }
          .message {
            display: inline-block; // 消息宽度自适应
            background-color: #eceaea;
            border-radius: 15px;
            max-width: 70%;
            padding: 10px;
            margin-bottom: 5px;
          }
          .time {
            font-size: 13px;
            color: #716e6e;
          }
        }
      }
      .user-info {
        display: flex;
        justify-content: flex-end;
        margin-bottom: 10px;
        .user-img-bgc {
          flex-shrink: 0; // 头像不被压缩
          margin-right: 10px;
          // 圆形背景
          display: flex;
          justify-content: center;
          align-items: center;
          width: 30px;
          height: 30px;
          border-radius: 50%;
          background: linear-gradient(135deg, #6b7280, #4b5563);
          img {
            width: 15px;
            height: 15px;
          }
        }
        .user-msg {
          display: flex;
          flex-direction: column;
          justify-content: flex-end;
          align-items: flex-end;
          margin-right: 5px;
          .user-message {
            display: inline-block; // 消息宽度自适应
            background-color: #eceaea;
            border-radius: 15px;
            max-width: 70%;
            padding: 10px;
            margin-bottom: 5px;
          }
          .user-time {
            font-size: 13px;
            color: #716e6e;
          }
        }
      }
    }
    .footer {
      flex-shrink: 0;
      display: flex;
      gap: 10px;
      padding: 20px;
      background-color: #fff;
      border-bottom-left-radius: 15px;
      border-bottom-right-radius: 15px;
      .msg {
        flex: 1;
        span {
          font-size: 14px;
          color: #464444;
        }
      }
      .el-button {
        flex-shrink: 0;
        width: 60px;
        height: 60px;
        border-radius: 15px;
        background-color: #f59e0b;
        color: #fff;
      }
    }
  }
}
</style>
