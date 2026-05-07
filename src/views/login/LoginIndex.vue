<script setup>
import { useRouter } from 'vue-router'
import { ref } from 'vue'
import { manerLogin, userRegister } from '@/api/user'
import { useUserStore } from '@/stores'
const imgUrl = new URL('@/assets/robot-fill.png', import.meta.url).href
const router = useRouter()
const islogin = ref(true)
const userStore = useUserStore()
// 登录表单数据
const manerInfoRef = ref(null)
const manerInfo = ref({
  username: '',
  password: '',
})
const rules = ref({
  username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, max: 10, message: '密码长度必须是6~10位', trigger: 'blur' },
  ],
})
// 注册表单数据
const registerInfoRef = ref(null)
const registerInfo = ref({
  username: '',
  email: '',
  nickname: '',
  phone: '',
  password: '',
  confirmPassword: '',
  gender: 1,
  userType: 1,
})
const resRules = ref({
  username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
  nickname: [{ required: true, message: '请输入用户昵称', trigger: 'blur' }],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, max: 10, message: '密码长度必须是6~10位', trigger: 'blur' },
  ],
  email: [
    { required: true, message: '请输入邮箱', trigger: 'blur' },
    {
      pattern: /^([a-zA-Z0-9_-])+@([a-zA-Z0-9_-])+(\.[a-zA-Z0-9_-])+/,
      message: '邮箱格式错误',
      trigger: 'blur',
    },
  ],
  phone: [
    { required: true, message: '请输入手机号', trigger: 'blur' },
    { pattern: /^1[3-9]\d{9}$/, message: '手机号格式错误', trigger: 'blur' },
  ],
  confirmPassword: [
    { required: true, message: '请再次输入密码', trigger: 'blur' },
    {
      validator: (rule, value, callback) => {
        if (value !== registerInfo.value.password) {
          callback(new Error('两次输入的密码不一致'))
        } else {
          callback()
        }
      },
      trigger: 'blur',
    },
  ],
})
const mlogin = async () => {
  await manerInfoRef.value.validate()
  const res = await manerLogin(manerInfo.value)
  ElMessage.success('登录成功')
  // console.log(res)
  userStore.setToken(res.data.data.token)
  userStore.getMannerInfo(res.data.data.userInfo)
  if (res.data.data.roleType === '2') {
    router.replace('/')
  } else if (res.data.data.roleType === '1') {
    router.replace('/front')
  }
}
const registerAccount = async () => {
  await registerInfoRef.value.validate()
  const res = await userRegister(registerInfo.value)
  console.log(res)
  if (res.data.success) {
    ElMessage.success('注册成功')
    islogin.value = true
  } else {
    ElMessage.error(res.data.message || '注册失败')
  }
}
</script>
<template>
  <div class="login">
    <div class="login-left">
      <h3>心理AI助手</h3>
      <p>每个深夜，每个焦虑的时刻，我们都在这里。不必独自承受，让心与心的连接温暖你的每一天</p>
      <div class="icon">
        <el-image :src="imgUrl" style="width: 90px; height: 90px" />
      </div>
    </div>
    <el-form
      ref="manerInfoRef"
      class="login-right"
      v-if="islogin"
      label-position="top"
      :model="manerInfo"
      :rules="rules"
    >
      <p @click="router.push(-1)" class="back">
        <el-icon><back /></el-icon>返回首页
      </p>
      <div class="title">
        <h2>登录您的账号</h2>
        <p>请输入您的账号信息</p>
      </div>
      <el-form-item label="用户名或邮箱" prop="username">
        <el-input
          v-model="manerInfo.username"
          placeholder="请输入用户名和邮箱"
          style="width: 300px"
        />
      </el-form-item>
      <el-form-item label="密码" prop="password">
        <el-input
          type="password"
          show-password
          v-model="manerInfo.password"
          placeholder="请输入密码"
          style="width: 300px"
        />
      </el-form-item>
      <el-button @click="mlogin" type="primary" style="width: 300px">登录账户</el-button>
      <p @click="islogin = false">还没有账户？去注册</p>
    </el-form>
    <el-form
      v-else
      class="login-right"
      label-position="top"
      ref="registerInfoRef"
      :model="registerInfo"
      :rules="resRules"
    >
      <div class="title">
        <h2>创建您的账号</h2>
        <p>请填写您的注册信息</p>
      </div>
      <el-form-item label="用户名或邮箱" prop="username">
        <el-input
          v-model="registerInfo.username"
          style="width: 300px"
          placeholder="请输入用户名和邮箱"
        />
      </el-form-item>
      <el-form-item label="邮箱" prop="email">
        <el-input v-model="registerInfo.email" style="width: 300px" placeholder="请输入邮箱" />
      </el-form-item>
      <el-form-item label="昵称" prop="nickname">
        <el-input
          v-model="registerInfo.nickname"
          style="width: 300px"
          placeholder="请输入昵称（可选）"
        />
      </el-form-item>
      <el-form-item label="手机号" prop="phone">
        <el-input v-model="registerInfo.phone" style="width: 300px" placeholder="请输入手机号" />
      </el-form-item>
      <el-form-item label="密码" prop="password">
        <el-input
          type="password"
          show-password
          v-model="registerInfo.password"
          style="width: 300px"
          placeholder="请输入密码"
        />
      </el-form-item>
      <el-form-item label="确认密码" prop="confirmPassword">
        <el-input
          type="password"
          show-password
          v-model="registerInfo.confirmPassword"
          style="width: 300px"
          placeholder="请再次输入密码"
        />
      </el-form-item>
      <el-button @click="registerAccount" style="width: 300px" type="primary">创建账户</el-button>
      <p @click="islogin = true">以有账户？去登录</p>
    </el-form>
  </div>
</template>
<style lang="scss" scoped>
.login {
  display: flex;
  .login-left {
    flex: 1;
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    height: 100vh;
    background: linear-gradient(90deg, rgb(74, 156, 140) 0%, rgb(61, 138, 122) 100%)
      rgba(74, 156, 140, 0.95);
    h3 {
      font-size: 30px;
      color: #fff;
      margin-bottom: 15px;
    }
    p {
      color: #fff;
      margin-bottom: 20px;
      width: 400px;
      text-align: center;
      line-height: 1.5;
    }
    .icon {
      display: flex;
      justify-content: center;
      align-items: center;
      width: 160px;
      height: 160px;
      border-radius: 50%;
      border: 2px solid rgba(255, 255, 255, 0.2);
      background: linear-gradient(
        135deg,
        rgba(255, 255, 255, 0.15) 0%,
        rgba(255, 255, 255, 0.05) 100%
      );
      box-shadow:
        0 15px 35px rgba(0, 0, 0, 0.1),
        inset 0 1px 0 rgba(255, 255, 255, 0.3);
    }
  }
  .login-right {
    flex: 1;
    display: flex;
    justify-content: center;
    align-items: center;
    flex-direction: column;
    background-color: #fff;
    .back {
      width: 300px;
      display: flex;
      justify-content: left;
      margin-bottom: 30px;
    }
    .title {
      margin-bottom: 20px;
      h2 {
        font-weight: 700;
        font-size: 30px;
      }
      p {
        font-weight: 400;
        font-size: 15px;
        color: gray;
        text-align: center;
      }
    }
    button {
      margin-top: 10px;
      margin-bottom: 10px;
    }
  }
}
</style>
