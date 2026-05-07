<script setup>
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { knowledgeDetail } from '@/api/frontUser'
const url = new URL('@/assets/book.png', import.meta.url).href
const route = useRoute()
const articleId = route.params.id
const article = ref('')
const getArticleDetail = async () => {
  const res = await knowledgeDetail(articleId)
  article.value = res.data.data
  // console.log(article.value)
}
onMounted(() => {
  getArticleDetail()
})
</script>
<template>
  <div class="header">
    <img :src="url" alt="" />
    <p>知识文章详情</p>
  </div>
  <div class="main">
    <div class="title">
      <h4>文章信息</h4>
      <div class="tag">
        <el-tag size="large" type="primary">{{ article.categoryName }}</el-tag>
        <el-icon><List /></el-icon>{{ article.updatedAt }}
      </div>
      <h1>{{ article.title }}</h1>
      <p class="summary">{{ article.summary }}</p>
      <div class="icon">
        <div style="margin-right: 15px">
          <el-icon><UserFilled /></el-icon>{{ article.authorName }}
        </div>
        <div>
          <el-icon><Platform /></el-icon>{{ article.readCount }}次阅读
        </div>
      </div>
    </div>
    <div class="content">
      <h3>正文内容</h3>
      <div v-html="article.content" class="text"></div>
      <div class="relate-tag">
        <h4>相关标签</h4>
        <el-tag v-for="(item, index) in article.tagArray" :key="index" type="info">{{
          item
        }}</el-tag>
      </div>
    </div>
  </div>
</template>
<style lang="scss" scoped>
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
  width: 800px;
  margin: 20px auto;
  .title {
    padding: 15px;
    background-color: #fff;
    border-radius: 10px;
    margin-bottom: 20px;
    .tag {
      margin-top: 20px;
      margin-bottom: 20px;
      .el-tag {
        margin-right: 10px;
      }
    }
    .summary {
      // 浅绿色背景
      background-color: #e0fdd6;
      padding: 10px;
      //左边框圆角
      border-left: 5px solid #8cf50b;
      margin-top: 10px;
      margin-bottom: 20px;
      font-size: 16px;
    }
    .icon {
      display: flex;
      justify-content: flex-start;
      .el-icon {
        margin-right: 5px;
      }
    }
  }
  .content {
    padding: 20px;
    background-color: #fff;
    border-radius: 10px;
    h3 {
      font-size: 22px;
    }
    .text {
      margin-top: 20px;
      color: #5a5757;
      margin-bottom: 20px;
    }
    .relate-tag {
      padding-top: 20px;
      border-top: 1px solid #c8c0c0;
      h4 {
        margin-bottom: 10px;
      }
      .el-tag {
        margin-right: 10px;
      }
    }
  }
}
</style>
