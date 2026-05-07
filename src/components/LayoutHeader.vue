<script setup>
// import { ref } from 'vue'
import router from '@/router'
import { useUserStore } from '@/stores'
import { handelOpen } from '@/stores/moudles'
import { useRoute } from 'vue-router'
import { computed } from 'vue'
import { userLoginout } from '@/api/user'
const userStore = useUserStore()
const route = useRoute()
// 获取子路由数据
const subRoutes = router.options.routes[1].children

// 获取当前路由的标题
const currentRouteTitle = computed(() => {
  const currentRoute = subRoutes.find((item) => item.path === route.path)
  return currentRoute.meta.title
})
const outLogin = async () => {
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
    router.push('/login')
  } catch {
    // 用户取消操作
  }
}
</script>

<template>
  <el-header class="menu-head">
    <div class="head-left">
      <el-button v-if="handelOpen().isCollapse" @click="handelOpen().changeISCollapse()"
        ><el-icon><Fold /></el-icon
      ></el-button>
      <el-button v-else @click="handelOpen().changeISCollapse()"
        ><el-icon><Expand /></el-icon
      ></el-button>
      <span>{{ currentRouteTitle }}</span>
    </div>
    <div class="head-right">
      <el-avatar src="https://cube.elemecdn.com/0/88/03b0d39583f48206768a7534e55bcpng.png" />
      <el-dropdown>
        <span class="el-dropdown-link">
          {{ userStore.mannerMsg.username }}
          <el-icon class="el-icon--right">
            <arrow-down />
          </el-icon>
        </span>
        <template #dropdown>
          <el-dropdown-menu>
            <el-dropdown-item @click="outLogin">退出登录</el-dropdown-item>
          </el-dropdown-menu>
        </template>
      </el-dropdown>
    </div>
  </el-header>
</template>
<style scoped lang="scss">
.menu-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 100%;
  height: 70px;
  background-color: #fff;
  .head-left {
    display: flex;
    align-items: center;
    padding: 10px;
    button {
      margin-right: 15px;
      width: 45px;
      height: 35px;
    }
    span {
      font-weight: bold;
      font-size: 24px;
    }
  }
  .head-right {
    display: flex;
    align-items: center;
    .el-dropdown-link {
      margin-left: 10px;
      margin-right: 5px;
      font-size: 15px;
      font-weight: 500;
    }
  }
}
</style>
