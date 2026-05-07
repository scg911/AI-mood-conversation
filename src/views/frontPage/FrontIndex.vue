<script setup>
import { useUserStore } from '@/stores'
import { userLoginout } from '@/api/user'
// import { nextTick } from 'vue'
import router from '@/router'
const userStore = useUserStore()
const url = new URL('@/assets/机器人.png', import.meta.url).href
const loginOut = async () => {
  try {
    await ElMessageBox.confirm('您确定要退出登录吗?', 'Warning', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning',
    })
    await userLoginout()
    userStore.removeToken()
    userStore.removeMannerInfo()
    ElMessage.success('退出成功')
    // 在 consult 或 diary 页面退出时，跳转到首页
    const currentPath = window.location.pathname
    if (currentPath === '/front/consult' || currentPath === '/front/diary') {
      window.location.href = '/front'
    }
  } catch {
    // 用户取消操作
  }
}
</script>
<template>
  <el-container>
    <el-header class="header">
      <div class="hLeft">
        <img :src="url" />
        <p>心理健康AI助手</p>
      </div>
      <div class="hRight" v-if="!userStore.token || userStore.mannerMsg.userType === 2">
        <router-link to="/front/index"><p>首页</p></router-link>
        <router-link to="/front/knowledge"><p>知识库</p></router-link>
        <el-button @click="router.push('/login')" type="primary">登录</el-button>
      </div>
      <div class="hRight" v-if="userStore.mannerMsg.userType === 1">
        <router-link to="/front/index"><p>首页</p></router-link>
        <router-link to="/front/consult"><p>AI咨询</p></router-link>
        <router-link to="/front/diary"><p>情绪日记</p></router-link>
        <router-link to="/front/knowledge"><p>知识库</p></router-link>
        <el-button @click="loginOut">退出登录</el-button>
      </div>
    </el-header>
    <el-main class="main"><router-view></router-view></el-main>
  </el-container>
</template>
<style lang="scss" scoped>
.header {
  background-color: #fff;
  display: flex;
  justify-content: space-around;
  align-items: center;
  height: 50px;
  .hLeft {
    height: 100%;
    display: flex;
    align-items: center;
    justify-content: flex-start;
    img {
      width: 40px;
      height: 40px;
      margin-right: 10px;
    }
    p {
      font-weight: 700;
      font-size: 20px;
    }
  }
  .hRight {
    display: flex;
    justify-content: flex-end;
    align-items: center;
    p {
      font-weight: 500;
      margin-right: 35px;
    }
  }
}
.main {
  padding: 0;
}
</style>
