<template>
    <div class="home-container">
        <div class="content">
            <div class="text">
                <div class="title">
                    <p>一次温暖的对话</p>
                    <p class="highlight-text">保持好心情</p>
                </div>
                <p>每个深夜，我都在这里，每个焦虑的时刻，我都在这里。希望你每天都能开开心心的，喜欢看见你笑的样子。</p>
                <div class="hero-actions">
                    <el-button size="large" @click="router.push('/consult')">开始倾诉，获得陪伴</el-button>
                    <el-button size="large" color="transparent" style="border-color:#fff;" @click="router.push('/emotion')">记录心情，释放情感</el-button>
                </div>
            </div>
            <div class="robot">
                <el-image :src="robotIcon" style="width: 150px; height: 150px;"></el-image>
            </div>
        </div>
    </div>
</template>

<script lang="ts" setup>
defineOptions({
    name: "Home"
})
import robotIcon from '@/assets/images/robot-fill.png'
import {useRouter} from 'vue-router'
const router = useRouter()

</script>

<style lang="scss" scoped>
.home-container {
    background: linear-gradient(90deg, rgb(74, 156, 140) 0%, rgb(61, 138, 122) 100%) rgba(74, 156, 140, 0.95);
    color: white;
    padding: 5rem 0;
    height: calc(100vh - 370px);
    display: flex;
    align-items: center;
    justify-content: center;
    .content {
      display: flex;
      justify-content: center;
      align-items: center;
      gap: 30px;
        .text {
            width: 500px;
            .title {
                font-size: 45px;
                font-weight: bold;
                // line-height: 1.2;
                margin-bottom: 15px;
                .highlight-text {
                    color: #ffd700;
                }
            }
            .hero-actions {
                margin-top: 30px;
            }
        }
        .robot {
            display: flex;
            justify-content: center;
            align-items: center;
            width: 260px;
            height: 260px;
            border-radius: 50%;
            border: 2px solid rgba(255, 255, 255, 0.2);
            background: linear-gradient(135deg, rgba(255, 255, 255, 0.15) 0%, rgba(255, 255, 255, 0.05) 100%);
            box-shadow: 0 15px 35px rgba(0, 0, 0, 0.1),inset 0 1px 0 rgba(255, 255, 255, 0.3);
        }
    }
}
</style>