<script setup>
import { useRouter } from 'vue-router'
const router = useRouter()
const imgUrl = new URL('@/assets/robot-fill.png', import.meta.url).href
</script>
<template>
  <div class="main">
    <div class="main-left">
      <h3>一次温暖的对话</h3>
      <h4>化孤独为慰藉</h4>
      <p>每个深夜，每个焦虑的时刻，我们都在这里。不必独自承受，让心与心的连接温暖你的每一天</p>
      <div class="btn">
        <el-button @click="router.push('/front/consult')">开始倾诉，获得陪伴</el-button>
        <el-button @click="router.push('/front/diary')" class="btn2">记录心情，释放情感</el-button>
      </div>
    </div>
    <div class="main-right">
      <el-image :src="imgUrl" style="width: 120px; height: 120px" />
    </div>
  </div>
</template>
<style lang="scss" scoped>
.main {
  height: calc(100vh - 50px);
  display: flex;
  justify-content: center;
  align-items: center;
  background: linear-gradient(90deg, rgb(74, 156, 140) 0%, rgb(61, 138, 122) 100%)
    rgba(74, 156, 140, 0.95);
  .main-left {
    margin-right: 30px;
    h3 {
      font-size: 30px;
      font-weight: 700;
      color: #fff;
      margin-bottom: 5px;
    }
    h4 {
      font-size: 30px;
      font-weight: 700;
      color: yellow;
      margin-bottom: 10px;
    }
    p {
      color: #fff;
      margin-bottom: 20px;
      width: 400px;
      text-align: left;
      line-height: 1.5;
      margin-bottom: 20px;
    }
    .btn {
      .btn2 {
        // 透明背景
        background-color: transparent;
        color: #fff;
        border: 1px solid #fff;
        border-radius: 5px;
        transition: all 0.3s ease;

        &:hover {
          background-color: rgba(255, 255, 255, 0.1); // 添加半透明白色背景
          border-color: rgba(255, 255, 255, 0.8); // 边框变亮
          box-shadow: 0 0 15px rgba(255, 255, 255, 0.3); // 添加白色光效
        }

        &:active {
          background-color: rgba(255, 255, 255, 0.2);
        }
      }
    }
  }
  .main-right {
    display: flex;
    justify-content: center;
    align-items: center;
    width: 200px;
    height: 200px;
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
</style>
