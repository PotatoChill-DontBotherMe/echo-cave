<template>
    <div class="page-head">
        <p class="page-title">{{ props.title }}</p>
        <!-- <p class="page-title">{{ route.meta.title }}</p> -->
        <!-- <div class="btn-group">
            <el-button type="primary">新增</el-button>
        </div> -->
        <slot name="btn"></slot>
    </div>
</template>

<script lang="ts" setup>
defineOptions({
    name: "PageHead"
})
// import { useRoute } from 'vue-router';
// const route = useRoute();
const props = defineProps({
    title: {
        type: String,
        default: '默认标题'
    }
})

</script>

<style scoped>
.page-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    box-sizing: border-box;
    background-color: #fff;
    padding: 8px 5px;
    margin-bottom: 8px;

    .page-title {
        font-size: 20px;
    }
}
</style>