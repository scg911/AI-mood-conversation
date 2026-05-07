<script setup>
import { getConsultList } from '@/api/article'
import { onMounted, ref } from 'vue'
import ConsultDetail from '@/components/ConsultDetail.vue'
const consultList = ref({
  currentPage: 1,
  size: 10,
  total: 0,
})
const detailVisible = ref(false)
const totalPage = ref(0)
const formList = ref([])
const consultListData = async () => {
  const res = await getConsultList(consultList.value)
  formList.value = res.data.data.records
  totalPage.value = Math.ceil(res.data.data.total / res.data.data.size)
  // console.log(res)
}
const changePage = (val) => {
  consultList.value.currentPage = val
  consultListData()
}
const detailRef = ref(null)
const handelDetail = (row) => {
  // console.log(row)
  detailRef.value.showDetail(row)
  detailVisible.value = true
}
onMounted(() => {
  consultListData()
})
</script>
<template>
  <div class="main">
    <el-table stripe :data="formList">
      <el-table-column label="会话ID" width="150">
        <template #default="scoped">
          <div class="nickName">{{ scoped.row.userNickname }}</div>
        </template>
      </el-table-column>
      <el-table-column label="情绪标签" width="600">
        <template #default="scoped">
          <div class="multi-data">
            <h4>{{ scoped.row.sessionTitle }}</h4>
            <p>{{ scoped.row.lastMessageContent }}</p>
            <!-- 可以添加更多数据，例如 -->
            <!-- <p>{{ scoped.row.yetAnotherField }}</p> -->
          </div>
        </template>
      </el-table-column>
      <el-table-column label="消息数" prop="messageCount" />
      <el-table-column label="时间" prop="lastMessageTime" />
      <el-table-column label="操作" header-align>
        <template #default="scoped">
          <el-button @click="handelDetail(scoped.row)" text type="primary">详情</el-button>
        </template>
      </el-table-column>
    </el-table>
    <el-pagination
      @current-change="changePage"
      v-model:current-page="consultList.currentPage"
      layout="prev, pager, next"
      :total="totalPage"
      class="page"
    />
    <ConsultDetail ref="detailRef" v-model:dialogVisible="detailVisible"></ConsultDetail>
  </div>
</template>
<style scoped lang="scss">
.main {
  height: 100%;
  padding: 20px 15px 10px;
  background-color: #fff;
  box-sizing: border-box;
  overflow: auto;
  .nickName {
    // 一个圆圈的灰色背景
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
.multi-data {
  P {
    margin-top: 5px;
    font-weight: 400;
    color: grey;
    // 只显示两行
    overflow: hidden;
    text-overflow: ellipsis;
    display: -webkit-box;
    display: box;
    -webkit-line-clamp: 2;
    line-clamp: 2;
    -webkit-box-orient: vertical;
    box-orient: vertical;
  }
}
</style>
