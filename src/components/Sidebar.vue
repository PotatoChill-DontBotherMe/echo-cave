<template>
    <el-aside :width="isCollapse ? '64px' : '220px'">
        <el-menu default-active="2" class="menu" :collapse="isCollapse" :collapse-transition="false">
            <div class="logo">
                <el-image :src="robotIcon" alt="logo" :class="{'is-collapse': isCollapse,'is-not': !isCollapse}" />
                <div v-show="!isCollapse">
                    <h1 class="logo-title">Echo Cave</h1>
                    <p class="logo-sub-title">管理端</p>
                </div>
            </div>
            <el-menu-item v-for="item in router.options.routes[0]!.children" :key="item.path" :index="item.path"
                @click="handleClick">
                <el-icon>
                    <component :is="item.meta?.icon" />
                </el-icon>
                <span>{{ item.meta?.title }}</span>
            </el-menu-item>
        </el-menu>
    </el-aside>
</template>

<script lang="ts" setup>
defineOptions({
    name: "Sidebar"
})
import { computed } from 'vue';
import { useRouter } from 'vue-router';
import { useAdminStore } from '@/stores/admin';
import { storeToRefs } from 'pinia';

const router = useRouter();

const adminStore = useAdminStore();
const { isCollapse } = storeToRefs(adminStore);
// const isCollapse = adminStore.isCollapse; // 不是响应式数据
// const isCollapse = computed(() => adminStore.isCollapse);

// console.log(router.options.routes[0]);
// console.log(router.options.routes);

// 图片资源的使用
// const iconUrl = new URL('@/assets/images/logo.png', import.meta.url).href;
// console.log(new URL('@/assets/images/logo.png', import.meta.url));
import robotIcon from '@/assets/images/机器人.png';
// console.log(robotIcon);


const handleClick = (key: any) => {
    const currentRoute = router.options.routes[0];
    router.push(`${currentRoute!.path}/${key.index}`);
}

</script>

<style scoped>
.menu {
    height: 100%;

    .logo {
        display: flex;
        box-sizing: border-box;
        height: 72px;
        padding: 10px;
        border-bottom: 1px solid #d7d7d7;
        background-color: #fff;

        .is-collapse {
            width: 43px;
            height: 43px;
            padding-top:5px;
        }

        .is-not {
            width: 43px;
            height: 43px;
            margin-right: 10px;
            padding-top:5px;
        }

        .logo-title {
            font-size: 20px;
            font-weight: bold;
        }

        .logo-sub-title {
            font-size: 14px;
            color: #6e6e6e;
        }
    }
}
</style>