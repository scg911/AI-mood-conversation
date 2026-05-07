<script setup>
import { useRouter, useRoute } from 'vue-router'
import { handelOpen } from '@/stores/moudles'
const router = useRouter()
const route = useRoute()
const imgUrl = new URL('@/assets/机器人.png', import.meta.url).href

// console.log(router.options.routes[0].children)
</script>
<template>
  <el-aside class="aside" :width="handelOpen().isCollapse ? '64px' : '200px'">
    <el-menu
      class="menu"
      :collapse-transition="false"
      :collapse="handelOpen().isCollapse"
      :default-active="route.path"
    >
      <div class="logo">
        <img :src="imgUrl" alt="" />
        <div class="logoText" v-show="!handelOpen().isCollapse">
          <h3>心里健康AI助手</h3>
          <p>管理后台</p>
        </div>
      </div>
      <el-menu-item
        v-for="item in router.options.routes[1].children"
        :index="item.path"
        :key="item.path"
        @click="router.push(`${item.path}`)"
      >
        <el-icon><component :is="item.meta.icon" /></el-icon>
        <span class="itemText">{{ item.meta.title }}</span>
      </el-menu-item>
    </el-menu>
  </el-aside>
</template>
<style scoped lang="scss">
.aside {
  .menu {
    height: 100%;
    .logo {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 15px;
      background-color: #fff;
      border-bottom: #999;
    }
    img {
      height: 32px;
      width: 32px;
    }
    .logoText {
      flex: 1;
    }
    h3 {
      font-size: 16px;
      font-weight: 600;
      margin: 0;
    }
    p {
      font-size: 12px;
      color: #999;
      margin: 0;
    }
    .itemText {
      text-align: center;
    }
  }
}
</style>
