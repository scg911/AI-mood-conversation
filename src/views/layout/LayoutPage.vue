<script setup>
import LayoutAside from '@/components/LayoutAside.vue'
import LayoutHeader from '@/components/LayoutHeader.vue'
</script>
<template>
  <div class="common-layout">
    <el-container class="container">
      <LayoutAside></LayoutAside>
      <el-container direction="vertical">
        <LayoutHeader></LayoutHeader>
        <el-main><router-view></router-view></el-main>
      </el-container>
    </el-container>
  </div>
</template>
<style scoped lang="scss">
.common-layout {
  height: 100vh;
  .container {
    height: 100%;
  }
}
</style>
