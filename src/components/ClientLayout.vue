<template>
    <div class="frontend-layout">
        <div class="navbar-container">
            <div class="brand-section">
                <el-image :src="robotIcon" alt="Echo Cave" class="brand-logo" />
                <h1 class="brand-name">Echo Cave</h1>
            </div>
            <div class="nav-section">
                <router-link to="/" class="nav-link">首页</router-link>
                <router-link to="/consult" class="nav-link" v-if="isLogin">AI咨询</router-link>
                <router-link to="/emotion" class="nav-link" v-if="isLogin">情绪日记</router-link>
                <router-link to="/knowledge" class="nav-link">知识库</router-link>
                <el-button size="small" v-if="isLogin" @click="handleLogout">退出登录</el-button>
                <template v-else>
                    <router-link to="/auth/login" class="nav-link">登录</router-link>
                    <router-link to="/auth/register" class="nav-link">
                        <el-button type="primary">注册</el-button>
                    </router-link>
                </template>
            </div>
        </div>
        <div class="main-content">
            <router-view v-slot="{ Component, route }">
                <keep-alive :include="clientKeepAliveNames" :max="10">
                    <component :is="Component" :key="route.fullPath" />
                </keep-alive>
            </router-view>
        </div>
        <div class="footer-container">
            <div class="footer-bottom">&copy;2026 Echo Cave. All rights reserved.</div>
        </div>
    </div>
</template>

<script setup>
defineOptions({
    name: "ClientLayout"
})
import robotIcon from '@/assets/images/机器人.png'
import { logout } from '@/api/admin'
import { ElMessage, ElMessageBox } from 'element-plus'
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()

/** 与各页面 defineOptions({ name }) 一致，用于 keep-alive 缓存 */
const clientKeepAliveNames = ['Home', 'Consult', 'Emotion', 'Knowledge', 'KnowledgeDetail']

// 是否已经登录
const isLogin = ref(false)

onMounted(() => {
    isLogin.value = !!localStorage.getItem('token')
})

// 退出登录
const handleLogout = () => {
    ElMessageBox.confirm(
        `确定要登出吗？`,
        '登出确认',
        {
            confirmButtonText: '确认',
            cancelButtonText: '取消',
            type: 'info'
        }
    ).then(async () => {
        await logout()
        localStorage.removeItem('token')
        localStorage.removeItem('userInfo')
        ElMessage.success('登出成功')
        router.push('/auth/login')
    }).catch(error => {
        ElMessage.info('取消登出')
    })
}
</script>

<style lang="scss" scoped>
.frontend-layout {
    background-color: #fff;

    .navbar-container {
        max-width: 1200px;
        height: 100%;
        margin: 0 auto;
        padding: 10px;
        display: flex;
        align-items: center;
        justify-content: space-between;

        .brand-section {
            display: flex;
            align-items: center;

            .brand-logo {
                width: 50px;
                height: 50px;
            }

            .brand-name {
                margin-left: 10px;
                font-size: 24px;
                font-weight: 600;
                color: #333;
            }
        }

        .nav-section {
            display: flex;
            align-items: center;
            gap: 40px;

            .nav-link {
                color: #4b5563;
                font-size: 16px;
                font-weight: 500;

                &:hover {
                    color: #4A90E2;
                }
            }
        }
    }

    .footer-container {
        background: #1f2937;
        color: white;
        padding: 15px 0;
        margin-top: auto;

        .footer-bottom {
            max-width: 1200px;
            margin: 0 auto;
            padding: 0 10px;
            text-align: center;
        }
    }
}
</style>