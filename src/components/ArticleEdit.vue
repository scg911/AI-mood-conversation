<script setup>
import { ref, watch, nextTick } from 'vue'
import { uploadImg, addArticle, getArticleDetail, updateArticle } from '@/api/article'
import { fileBaseUrl } from '@/config'
import { QuillEditor } from '@vueup/vue-quill'
import '@vueup/vue-quill/dist/vue-quill.snow.css'
const props = defineProps({
  visDialog: {
    type: Boolean,
    default: false,
  },
  channelList: {
    type: Array,
    default: () => [],
  },
})
const commonTags = [
  '情绪管理',
  '焦虑',
  '抑郁',
  '压力',
  '睡眠',
  '冥想',
  '正念',
  '放松',
  '心理健康',
  '自我成长',
  '人际关系',
  '工作压力',
  '学习方法',
  '生活技巧',
]
const emit = defineEmits(['update:visDialog', 'refresh'])
const dialogVisible = ref(props.visDialog)
const artContent = ref({
  title: '',
  content: '',
  coverImage: '',
  categoryId: '',
  summary: '',
  tags: '',
  id: '',
})
watch(
  () => props.visDialog,
  (newValue) => {
    dialogVisible.value = newValue
  },
)

const handleClose = () => {
  emit('update:visDialog', false)
  artContent.value = {
    title: '',
    content: '',
    coverImage: '',
    categoryId: '',
    summary: '',
    tags: '',
    id: '',
  }
  imgUrl.value = ''
  nextTick(() => {
    editRef.value.setHTML('')
  })
}
const imgUrl = ref('')
const onUpload = async (file) => {
  const businessId = crypto.randomUUID()
  const res = await uploadImg(file.raw, {
    businessId: businessId,
  })
  // console.log(res, file.raw)
  imgUrl.value = fileBaseUrl + res.data.data.filePath
  artContent.value.coverImage = res.data.data.filePath
}
const editRef = ref()
const formRef = ref()
const rules = ref({
  title: [{ required: true, message: '请输入文章标题', trigger: 'blur' }],
  categoryId: [{ required: true, message: '请选择文章分类', trigger: 'blur' }],
  content: [{ required: true, message: '请输入文章内容', trigger: 'blur' }],
})
const showArt = async (row) => {
  const res = await getArticleDetail(row.id)
  // console.log(res)

  artContent.value.id = row.id
  artContent.value.title = res.data.data.title
  artContent.value.categoryId = res.data.data.categoryId
  artContent.value.summary = res.data.data.summary
  artContent.value.tags = res.data.data.tags.split(',')
  artContent.value.coverImage = res.data.data.coverImage
  imgUrl.value = fileBaseUrl + res.data.data.coverImage
  artContent.value.content = res.data.data.content
}
const newArt = async () => {
  await formRef.value.validate()
  const submitData = {
    ...artContent.value,
    // 将 tags 数组转换为字符串（使用逗号分隔）
    tags: Array.isArray(artContent.value.tags)
      ? artContent.value.tags.join(',')
      : artContent.value.tags,
  }
  if (artContent.value.id) {
    await updateArticle(artContent.value.id, submitData)
    ElMessage.success('更新成功')
  } else {
    await addArticle(submitData)
    ElMessage.success('添加成功')
  }
  emit('update:visDialog', false)
  emit('refresh')
}
defineExpose({
  showArt,
})
</script>
<template>
  <el-dialog v-model="dialogVisible" @close="handleClose" :title="artContent.id ? '编辑' : '新增'">
    <el-form :rules="rules" ref="formRef" :model="artContent" label-width="120">
      <el-form-item label="文章标题" prop="title">
        <el-input
          show-word-limit
          maxlength="200"
          v-model="artContent.title"
          placeholder="请输入文章标题"
        ></el-input>
      </el-form-item>
      <el-form-item label="所属分类" prop="categoryId">
        <el-select v-model="artContent.categoryId" placeholder="请选择分类">
          <el-option
            v-for="item in channelList"
            :label="item.categoryName"
            :value="item.id"
            :key="item.id"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="文章摘要">
        <el-input
          show-word-limit
          maxlength="1000"
          :autosize="{ minRows: 4, maxRows: 4 }"
          type="textarea"
          v-model="artContent.summary"
          placeholder="请输入文章摘要（可选）"
        ></el-input>
      </el-form-item>
      <el-form-item label="标签">
        <el-select
          clearable
          filterable
          allow-create
          multiple
          v-model="artContent.tags"
          placeholder="请输入或选择标签"
        >
          <el-option v-for="item in commonTags" :key="item" :label="item" :value="item"></el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="文章封面">
        <el-upload
          :auto-upload="false"
          :on-change="onUpload"
          class="avatar-uploader"
          :show-file-list="false"
        >
          <img v-if="imgUrl" :src="imgUrl" class="avatar" />
          <el-icon v-else class="avatar-uploader-icon"><Plus /></el-icon>
        </el-upload>
      </el-form-item>
      <el-form-item label="文章内容" prop="content">
        <div class="editor">
          <quill-editor
            ref="editRef"
            theme="snow"
            v-model:content="artContent.content"
            contentType="html"
          ></quill-editor>
        </div>
      </el-form-item>
      <el-form-item>
        <el-button @click="newArt" type="primary">{{ artContent.id ? '更新' : '添加' }}</el-button>
        <el-button @click="handleClose">取消</el-button>
      </el-form-item>
    </el-form>
  </el-dialog>
</template>
<style scoped lang="scss">
.avatar-uploader {
  :deep() {
    .avatar {
      width: 178px;
      height: 178px;
      display: block;
    }
    .el-upload {
      border: 1px dashed var(--el-border-color);
      border-radius: 6px;
      cursor: pointer;
      position: relative;
      overflow: hidden;
      transition: var(--el-transition-duration-fast);
    }
    .el-upload:hover {
      border-color: var(--el-color-primary);
    }
    .el-icon.avatar-uploader-icon {
      font-size: 28px;
      color: #8c939d;
      width: 178px;
      height: 178px;
      text-align: center;
    }
  }
}
.editor {
  width: 100%;
  :deep(.ql-editor) {
    min-height: 150px;
  }
}
</style>
