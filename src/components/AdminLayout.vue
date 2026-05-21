<template>
    <div class="admin-layout">
        <el-container class="main-container">
            <Sidebar />
            <el-container>
                <el-header>
                    <Navbar />
                </el-header>
                <el-main>
                    <RouterView class="content-container"></RouterView>
                </el-main>
            </el-container>
        </el-container>
    </div>
</template>

<script lang="ts" setup>
defineOptions({
    name: "AdminLayout"
})
import Sidebar from './Sidebar.vue'
import Navbar from './Navbar.vue'

</script>

<style lang="scss" scoped>
.admin-layout {
    height: 100vh;

    .main-container {
        height: 100%;

        .el-header {
            height: 72px !important;
        }

        .el-main {
            padding-bottom: 0;

            .content-container {
                box-sizing: border-box;
                // height: 100%;
                padding: 20px;
                background-color: #fff;
            }
        }
    }
}
</style>