<script setup>
import { getChannel, getArticle, handelDelArticle, updateArticleStatus } from '@/api/article'
import { ref, onMounted } from 'vue'
import ArticleEdit from '@/components/ArticleEdit.vue'
const dialogVisible = ref(false)
const channelList = ref([])
const articleList = ref([])
const totalPage = ref(0)
const articleObj = ref({
  title: '',
  categoryId: '',
  status: '',
  authorName: '',
  currentPage: 1,
  size: '',
})
const resetSearch = () => {
  articleObj.value = {
    title: '',
    categoryId: '',
    status: '',
    authorName: '',
    currentPage: 1,
    size: '',
  }
}
const articleChannel = async () => {
  const res = await getChannel()
  // console.log(res.data.data)
  channelList.value = res.data.data
}
const getArticleList = async () => {
  // 转换 currentPage 为字符串类型以满足后端要求
  const params = {
    ...articleObj.value,
    currentPage: articleObj.value.currentPage.toString(),
  }
  const res = await getArticle(params)
  // console.log(res.data.data)
  articleList.value = res.data.data.records
  totalPage.value = Number(res.data.data.pages)
  // console.log(articleList.value)
}
const delArticle = async (row) => {
  await ElMessageBox.confirm('您确定要删除吗?', '温馨提示', {
    confirmButtonText: '确认',
    cancelButtonText: '取消',
    type: 'warning',
  })
    .then(async () => {
      await handelDelArticle(row.id)
      getArticleList()
      // console.log(row)
    })
    .catch(() => {})
}
const changePage = (val) => {
  // console.log(val)
  articleObj.value.currentPage = val
  getArticleList()
}
const updateStatus = async (row) => {
  if (row.status === 2) {
    await ElMessageBox.confirm(`您确定要发布《${row.title}》吗?`, '温馨提示', {
      confirmButtonText: '确认',
      cancelButtonText: '取消',
      type: 'success',
    })
      .then(async () => {
        const status = { status: '1' }
        await updateArticleStatus(row.id, status)
        getArticleList()
        // console.log(row)
      })
      .catch(() => {})
  }
  if (row.status === 1) {
    await ElMessageBox.confirm(`您确定要下线《${row.title}》吗?`, '温馨提示', {
      confirmButtonText: '确认',
      cancelButtonText: '取消',
      type: 'warning',
    })
      .then(async () => {
        const status = { status: '2' }
        await updateArticleStatus(row.id, status)
        getArticleList()
        // console.log(row)
      })
      .catch(() => {})
  }
}
const RefEdit = ref()
const handleEdit = (row) => {
  RefEdit.value.showArt(row)

  dialogVisible.value = true
}
onMounted(() => {
  articleChannel()
  getArticleList()
})
</script>
<template>
  <div class="main">
    <div class="header">
      <el-form class="search">
        <el-form-item label="文章标题">
          <el-input v-model="articleObj.title" placeholder="请输入文章标题" style="width: 200px" />
        </el-form-item>
        <el-form-item label="分类">
          <el-select v-model="articleObj.categoryId" placeholder="选择分类" style="width: 200px">
            <el-option
              v-for="item in channelList"
              :label="item.categoryName"
              :value="item.id"
              :key="item.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="articleObj.status" placeholder="选择状态" style="width: 200px">
            <el-option label="已发布" value="1" />
            <el-option label="已下线" value="2" />
          </el-select>
        </el-form-item>
      </el-form>
      <div>
        <el-button @click="dialogVisible = true" type="primary">添加</el-button>
      </div>
    </div>
    <div class="btn">
      <el-button type="primary" @click="getArticleList">查询</el-button>
      <el-button @click="resetSearch">重置</el-button>
    </div>
    <el-table stripe style="width: 100%" :data="articleList" class="tableList">
      <el-table-column label="文章标题" width="350" fixed="left">
        <template #default="scoped">
          <div style="display: flex; align-items: center">
            <el-icon><timer /></el-icon>
            <span>{{ scoped.row.title }}</span>
          </div>
        </template>
      </el-table-column>
      <el-table-column label="分类" width="150">
        <template #default="scoped">
          <div style="display: flex; align-items: center">
            <el-icon><timer /></el-icon>
            <span>{{ scoped.row.categoryName }}</span>
          </div>
        </template>
      </el-table-column>
      <el-table-column prop="authorName" label="作者" width="100" />
      <el-table-column prop="readCount" label="阅读量" />
      <el-table-column prop="publishedAt" label="发布时间" width="200" />
      <el-table-column prop="address" label="操作" width="230" fixed="right">
        <template #default="scoped">
          <el-button @click="handleEdit(scoped.row)" text type="primary">编辑</el-button>
          <el-button
            @click="updateStatus(scoped.row)"
            v-if="scoped.row.status === 1"
            text
            type="warning"
            >下线</el-button
          >
          <el-button
            @click="updateStatus(scoped.row)"
            v-if="scoped.row.status === 2"
            text
            type="success"
            >发布</el-button
          >
          <el-button @click="delArticle(scoped.row)" text type="danger">删除</el-button>
        </template>
      </el-table-column>
    </el-table>
    <el-pagination
      @current-change="changePage"
      v-model:current-page="articleObj.currentPage"
      layout="prev, pager, next"
      :total="totalPage"
      class="page"
    />
  </div>
  <ArticleEdit
    ref="RefEdit"
    :channelList="channelList"
    v-model:visDialog="dialogVisible"
    @refresh="getArticleList"
  ></ArticleEdit>
</template>
<style scoped lang="scss">
.main {
  height: 100%;
  padding: 20px 15px 10px;
  background-color: #fff;
  box-sizing: border-box;
  overflow: auto;
  .header {
    display: flex;
    justify-content: space-between;
    .search {
      display: flex;
      justify-content: space-between;
      gap: 20px;
    }
  }
  .btn {
    margin-bottom: 20px;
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
