<template>
    <el-form ref="ruleFormRef" :model="formData">
        <el-row :gutter="20">
            <template v-for="item in formItemAttr" :key="item.prop">
                <el-col v-bind="item.col">
                    <el-form-item :label="item.label" :prop="item.prop">
                        <component v-model="formData[item.prop as keyof typeof formData]"
                            :is="getType(item.type as keyof typeof typeMap)" :placeholder="item.placeholder">
                            <template v-if="item.type === 'select'">
                                <el-option label="全部" value=""></el-option>
                                <el-option v-for="opt in item.options" :key="opt.value" :label="opt.label"
                                    :value="opt.value"></el-option>
                            </template>
                        </component>
                    </el-form-item>
                </el-col>
            </template>
        </el-row>
        <el-row>
            <el-button type="primary" @click="handleSearch">查询</el-button>
            <el-button @click="resetForm(ruleFormRef)">重置</el-button>
        </el-row>
    </el-form>
</template>

<script lang="ts" setup>
defineOptions({
    name: "TableSearch"
})
import { ref, reactive, computed } from 'vue';
import type { FormInstance } from 'element-plus'
import { type formItemInter } from '@/type/index'

// interface formItemInter {
//     label: string | number
//     prop: string
//     type: string
//     placeholder: string
//     options?: { label: string, value: string | number }[]
//     col?: Record<string, number>
// }
// const formData = reactive({
//     title: '',
//     type: '',
// })

// 收集表单数据
const formData = reactive<Record<string, string>>({});

// 从父组件获取表单属性
const props = defineProps<{
    formItem: formItemInter[]
}>()
const formItemAttr = computed(() => props.formItem.map(item => ({
    ...item,
    col: {
        xs: 24,  // 超小屏占24列（占满）
        sm: 12,  // 小屏占12列（一半）
        md: 8,   // 中屏占8列（1/3）
        lg: 6,   // 大屏占6列（1/4）
        xl: 6    // 超大屏占6列（1/4）
    }
})))


const typeMap = {
    input: 'el-input',
    select: 'el-select',
    date: 'el-date-picker',
}

const getType = (type: keyof typeof typeMap) => {
    return typeMap[type];
}

// 查询事件
const emit = defineEmits(['search']);
const handleSearch = () => {
    emit('search', formData);
}

// 重置表单（官方文档的代码）
const ruleFormRef = ref<FormInstance>() // 表单组件实例
const resetForm = (formEl: FormInstance | undefined) => {
    if (!formEl) return
    formEl.resetFields()
    handleSearch()
}
</script>

<style scoped></style>
