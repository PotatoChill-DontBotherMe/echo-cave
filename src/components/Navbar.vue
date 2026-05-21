<template>
    <div class="navbar">
        <div class="flex-box">
            <el-button @click="toggleCollapse">
                <el-icon>
                    <Expand />
                </el-icon>
            </el-button>
            <p class="title">{{ route.meta.title }}</p>
        </div>
        <div class="flex-box">
            <el-avatar src="https://cube.elemecdn.com/0/88/03b0d39583f48206768a7534e55bcpng.png" />
            <el-dropdown @command="handleCommand">
                <span class="el-dropdown-link flex-box">
                    admin
                    <el-icon class="el-icon--right">
                        <arrow-down />
                    </el-icon>
                </span>
                <template #dropdown>
                    <el-dropdown-menu>
                        <el-dropdown-item command="logout">登出</el-dropdown-item>
                        <el-dropdown-item command="updateProfile">修改资料</el-dropdown-item>
                    </el-dropdown-menu>
                </template>
            </el-dropdown>
        </div>
    </div>
</template>

<script lang="ts" setup>
defineOptions({
    name: "Navbar"
})
import { useRoute, useRouter } from 'vue-router';
import { useAdminStore } from '@/stores/admin';
import { logout } from '@/api/admin';
import { ElMessageBox, ElMessage } from 'element-plus';

const route = useRoute();
const router = useRouter();
const adminStore = useAdminStore();

function toggleCollapse() {
    adminStore.toggleCollapse();
}

function handleCommand(command: string) {
    if (command === 'logout') {
        // 处理登出逻辑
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
        }).catch(() => {
            ElMessage.info('已取消登出')
        })
    } else if (command === 'updateProfile') {
        // 处理修改资料逻辑
        console.log('修改资料');
    }
}

</script>

<style scoped>
.navbar {
    display: flex;
    justify-content: space-between;
    align-items: center;
    box-sizing: border-box;
    height: 72px;
    padding: 10px 20px;
    border-bottom: 1px solid #d7d7d7;
    background-color: #f5f5f5;

    .title {
        font-size: 20px;
        font-weight: bold;
        margin-left: 15px;
    }

    .el-avatar {
        margin-right: 10px;
    }

    .el-dropdown-link {
        cursor: pointer;
    }
}

.flex-box {
    display: flex;
    align-items: center;
    justify-content: center;
}
</style>