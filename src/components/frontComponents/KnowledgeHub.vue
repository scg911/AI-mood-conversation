<script setup>
import { onMounted, ref } from 'vue'
import { knowledgeData } from '@/api/frontUser'
import { fileBaseUrl } from '@/config'
import { useRouter } from 'vue-router'
const router = useRouter()
const url = new URL('@/assets/book.png', import.meta.url).href
const textData = ref({
  sortField: 'readCount',
  sortDirection: 'desc',
  currentPage: 1,
  size: 10,
})
const recommendInfo = ref(null)
const getTextInfo = async () => {
  const res = await knowledgeData(textData.value)
  recommendInfo.value = res.data.data.records
  // console.log(recommendInfo.value)
}
const pageList = ref(null)
const total = ref(0)
const getPageList = async () => {
  const params = {
    sortField: 'publishedAt',
    ...textData.value,
  }
  const res = await knowledgeData(params)
  pageList.value = res.data.data.records
  total.value = res.data.data.total
  // console.log(res)
}
const handleSizeChange = (val) => {
  textData.value.size = val // 重置到第一页
  textData.value.currentPage = 1
  getPageList() // 重新获取数据
}
const handleCurrentChange = (val) => {
  textData.value.currentPage = val
  getPageList() // 重新获取数据
}
const goArticle = (id) => {
  router.push(`/front/knowledge/article/${id}`)
}
onMounted(() => {
  getTextInfo()
  getPageList()
})
</script>
<template>
  <div class="header">
    <img :src="url" alt="" />
    <p>心理健康知识库</p>
  </div>
  <div class="main">
    <div class="main-left">
      <h5>推荐阅读</h5>
      <div class="content" v-for="item in recommendInfo" :key="item.id" @click="goArticle(item.id)">
        <p>{{ item.title }}</p>
        <span
          ><el-icon><Histogram /></el-icon>阅读量：{{ item.readCount }}</span
        >
      </div>
    </div>
    <div class="main-right">
      <div class="pageitem" v-for="item in pageList" :key="item.id" @click="goArticle(item.id)">
        <img
          :src="
            item.coverImage
              ? fileBaseUrl + item.coverImage
              : 'https://fuss10.elemecdn.com/a/3f/3302e58f9a181d2509f3dc0fa68b0jpeg.jpeg'
          "
          alt=""
        />
        <div class="text">
          <h4>
            {{ item.title }}<el-tag type="primary">{{ item.tags }}</el-tag>
          </h4>
          <p>
            <el-icon><UserFilled /></el-icon>{{ item.authorName }}
          </p>
          <p>
            <el-icon><List /></el-icon>{{ item.publishedAt }}
          </p>
          <p class="count">
            <el-icon><Platform /></el-icon>观看人数：{{ item.readCount }}
          </p>
        </div>
      </div>
      <el-pagination
        v-model:current-page="textData.currentPage"
        v-model:page-size="textData.size"
        :page-sizes="[3, 5, 10]"
        :background="true"
        layout="jumper,total, sizes, prev, pager, next"
        :total="total"
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
      />
    </div>
  </div>
</template>
<style scoped lang="scss">
.header {
  background: linear-gradient(135deg, #f59e0b 0%, #8b5cf6 100%);
  height: 100px;
  display: flex;
  justify-content: flex-start;
  align-items: center;
  img {
    margin-left: 30px;
    margin-right: 10px;
    width: 40px;
    height: 40px;
  }
  p {
    font-size: 25px;
    font-weight: 700;
    color: #fff;
  }
}
.main {
  margin-top: 20px;
  display: flex;
  align-items: flex-start;
  .main-left {
    border-radius: 10px;
    margin-left: 200px;
    background-color: #fff;
    width: 200px;
    padding: 10px;
    .content {
      margin-top: 10px;
      margin-bottom: 10px;
      // 左边框
      border-left: 5px solid #f59e0b;
      padding-left: 10px;
      p {
        font-size: 16px;
        font-weight: 700;
        margin-bottom: 10px;
      }
      span {
        font-size: 12px;
        font-weight: 400;
        // 浅灰色
        color: #999;
      }
      .el-icon {
        margin-right: 10px;
      }
    }
  }
  .main-right {
    margin-left: 20px;
    width: 800px;
    .pageitem {
      display: flex;
      width: 100%;
      border-radius: 10px;
      background-color: #fff;
      margin-bottom: 20px;
      padding: 10px;
      img {
        width: 200px;
        height: 120px;
        margin-right: 20px;
      }
      .text {
        h4 {
          margin-bottom: 5px;
          .el-tag {
            margin-left: 8px;
          }
        }
        p {
          font-size: 14px;
          .el-icon {
            margin-right: 10px;
          }
        }
        .count {
          margin-top: 15px;
          font-size: 15px;
        }
      }
    }
    .el-pagination {
      margin-bottom: 20px;
    }
  }
}
</style>
