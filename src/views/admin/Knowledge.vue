<template>
    <div>
        <PageHead title="知识文章">
            <template #btn>
                <el-button type="primary" @click="handleEdit(null)">新增</el-button>
            </template>
        </PageHead>
        <TableSearch :formItem="formItem" @search="handleSearch" />
        <el-table :data="tableData" style="width:100%;margin-top:15px;">
            <el-table-column prop="title" label="文章标题" width="230" fixed="left">
                <template #default="scope">
                    <div style="display: flex; align-items: center">
                        <el-icon>
                            <timer />
                        </el-icon>
                        <span style="margin-left: 10px">{{ scope.row.title }}</span>
                    </div>
                </template>
            </el-table-column>
            <el-table-column prop="categoryName" label="分类">
                <template #default="scope">
                    <div style="display: flex; align-items: center">
                        <el-icon>
                            <timer />
                        </el-icon>
                        <span style="margin-left: 10px">{{ scope.row.categoryName }}</span>
                    </div>
                </template>
            </el-table-column>
            <el-table-column prop="authorName" label="作者" width="180" />
            <el-table-column prop="readCount" label="阅读量" width="180" />
            <el-table-column prop="updatedAt" label="发布时间" width="180" />
            <el-table-column label="Operations" width="230" fixed="right">
                <template #default="scope">
                    <el-button text type="primary" @click="handleEdit(scope.row)">编辑</el-button>
                    <el-button text v-if="scope.row.status === 1" type="warning"
                        @click="handleUnpublish(scope.row)">下线</el-button>
                    <el-button text v-else type="success"
                        @click="handlePublish(scope.row)">上线</el-button>
                    <el-button text type="danger" @click="handleDelete(scope.row)">删除</el-button>
                </template>
            </el-table-column>
        </el-table>
        <el-pagination layout="prev, pager, next" :total="pagination.total" :page-size="pagination.size"
            v-model:current-page="pagination.currentPage" @current-change="handleSearch" style="margin-top:20px" />

        <ArticleDialog v-model:visible="dialogVisible" :detailData="detailData" :categories="categories"
            @submit="handleSearch" />
    </div>
</template>

<script lang="ts" setup>
defineOptions({
    name: "Knowledge"
})
import { onMounted, ref, reactive } from 'vue'
import PageHead from '@/components/PageHead.vue';
import TableSearch from '@/components/TableSearch.vue';
import { categoryTree, articlePage, getArticleDetail, changeArticleStatus, deleteKnowledgeArticle } from '@/api/admin'
import { ElMessage, ElMessageBox } from 'element-plus'
import { type formItemInter } from '@/type/index'
import ArticleDialog from '@/components/ArticleDialog.vue'

const dialogVisible = ref(false);

const formItem = reactive<formItemInter[]>([
    { label: '文章标题', prop: 'title', type: 'input', placeholder: '请输入文章标题' },
    { label: '文章类型', prop: 'categoryId', type: 'select', placeholder: '请选择文章类型' },
    { label: '状态', prop: 'status', type: 'select', placeholder: '请选择状态', options: [{ label: '草稿', value: '0' }, { label: '已发布', value: '1' }, { label: '已下线', value: '2' }] }
])

const tableData = ref<any[]>([])

const pagination = reactive({
    currentPage: 1,
    size: 10,
    total: 0
})

const handleSearch = async (formData: Record<string, string>) => {
    // console.log(formData);
    try {
        // console.log(formData,1234);

        const params = {
            ...pagination,
            ...formData
        }
        console.log(params);

        const { data: { records, total } } = await articlePage(params)
        // console.log(records);
        tableData.value = records
        pagination.total = total
    } catch (err) {
        ElMessage.error('获取知识文章列表失败')
    }
}

interface Category {
    id: number,
    categoryName: string,
}

const categories = ref<Array<{ label: string, value: number }>>([])
const categoryMap = reactive<Record<number, string>>({})

onMounted(async () => {
    try {
        const { data } = await categoryTree()
        categories.value = data.map((item: Category) => {
            categoryMap[item.id] = item.categoryName
            return {
                label: item.categoryName,
                value: item.id
            }
        })
        // console.log(categories.value)
        formItem[1]!.options = categories.value
        handleSearch({})
    } catch (err: any) {
        ElMessage.error('获取知识文章分类失败')
    }
})


const detailData = ref<any>(null)
const handleEdit = async (row: any) => {
    if (!row?.id) {
        // 新增
        detailData.value = null
        dialogVisible.value = true
    } else {
        // 编辑
        const { data } = await getArticleDetail(row.id)
        detailData.value = data
        dialogVisible.value = true
        console.log(detailData.value)
    }
}

// 上线知识文章
const handlePublish = (row: any) => {
    ElMessageBox.confirm(
        `确定要上线文章”${row.title}“吗？`,
        '上线确认',
        {
            confirmButtonText: '确认',
            cancelButtonText: '取消',
            type: 'info'
        }
    ).then(async () => {
        try {
            await changeArticleStatus(row.id, { status: 1 })
            ElMessage.success('上线知识文章成功')
            handleSearch({})
        } catch (err) {
            ElMessage.error('上线知识文章失败')
        }
    })
        .catch(() => {
            ElMessage.info('已取消上线')
        })
}

// 下线知识文章
const handleUnpublish = (row: any) => {
    ElMessageBox.confirm(
        `确定要下线文章”${row.title}“吗？`,
        '下线确认',
        {
            confirmButtonText: '确认',
            cancelButtonText: '取消',
            type: 'info'
        }
    ).then(async () => {
        try {
            await changeArticleStatus(row.id, { status: 2 })
            ElMessage.success('下线知识文章成功')
            handleSearch({})
        } catch (err) {
            ElMessage.error('下线知识文章失败')
        }
    })
        .catch(() => {
            ElMessage.info('已取消下线')
        })
}

// 删除知识文章
const handleDelete = (row: any) => {
    ElMessageBox.confirm(
        `确定要删除文章”${row.title}“吗？`,
        '删除确认',
        {
            confirmButtonText: '确认',
            cancelButtonText: '取消',
            type: 'info'
        }
    ).then(async () => {
        try {
            await deleteKnowledgeArticle(row.id)
            ElMessage.success('删除知识文章成功')
            handleSearch({})
        } catch (err) {
            ElMessage.error('删除知识文章失败')
        }
    })
        .catch(() => {
            ElMessage.info('已取消删除')
        })
}

</script>

<style scoped></style>