<template>
    <div class="knowledge-container">
        <div class="header-section">
            <div class="header-content">
                <el-image :src="bookIcon" style="width: 60px; height: 60px;"></el-image>
                <h1>心理健康知识库</h1>
            </div>
        </div>
        <div class="content">
            <!-- 左侧"推荐阅读" -->
            <div class="recommend-section" v-if="recommendList">
                <div class="section-title">推荐阅读</div>
                <div class="recommend-list">
                    <div class="recommend-item" v-for="item in recommendList" :key="item.id"
                        @click="showDetail(item.id)">
                        <h4>{{ item.title }}</h4>
                        <div class="read-count">
                            <el-icon>
                                <Histogram />
                            </el-icon>
                            <span>阅读量 ：{{ item.readCount }}</span>
                        </div>
                    </div>
                </div>
            </div>
            <!-- 右侧"文章列表" -->
            <div class="article-list" v-if="articleList">
                <div class="article-item" v-for="item in articleList" :key="item.id" @click="showDetail(item.id)">
                    <el-image :src="item.coverImage ? fileBaseURL + item.coverImage : defaultCover"
                        style="width:240px;height:160px"></el-image>
                    <div class="info">
                        <div class="title">
                            <h3>{{ item.title }}</h3>
                            <el-tag type="primary">{{ item.categoryName }}</el-tag>
                        </div>
                        <div style="margin-top:10px">
                            <div class="flex-box">
                                <el-icon>
                                    <Avatar />
                                </el-icon>
                                <span>{{ item.authorName }}</span>
                            </div>
                            <div class="flex-box">
                                <el-icon>
                                    <List />
                                </el-icon>
                                <span>{{ dayjs(item.publishedAt).format('YYYY-MM-DD') }}</span>
                            </div>
                        </div>
                        <div style="margin-top:20px">
                            <el-icon>
                                <Platform />
                            </el-icon>
                            <span>观看人数 : {{ item.readCount }}</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
        <div class="pagination-wrapper">
            <el-pagination layout="prev, pager, next" :total="pagination.total" :page-size="pagination.size"
                v-model:current-page="pagination.currentPage" @current-change="handlePagination" style="margin-top:20px"
                background />
        </div>
    </div>
</template>

<script setup>
defineOptions({
    name: "Knowledge"
})
import bookIcon from '@/assets/images/book.png'
import defaultCover from '@/assets/images/user.jpg'
import { getKnowledge } from '@/api/client'
import { ref, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { Histogram } from '@element-plus/icons-vue'
import { fileBaseURL } from '@/config'
import dayjs from 'dayjs'
import { useRouter } from 'vue-router'


onMounted(async () => {
    // 获取 推荐阅读列表
    await getRecommendList()
    // 获取 文章列表
    await getArticleList()
})

// 获取 左侧 推荐阅读列表
const recommendList = ref(null)
const getRecommendList = async () => {
    const recommendParams = {
        sortField: 'readCount',   // 调用该接口 获取推荐阅读列表的标识
        sortDirection: 'desc',
        currentPage: 1,
        size: 5
    }
    const { data: { records } } = await getKnowledge(recommendParams)
    recommendList.value = records
    // console.log(recommendList.value)
}

// 获取 右侧 文章列表
const articleList = ref(null)
const pagination = ref({
    currentPage: 1,
    size: 5,
    total: 0
})
const getArticleList = async () => {
    const articleParams = {
        sortField: 'publishedAt',  // 调用该接口 获取文章列表的标识
        sortDirection: 'desc',
        ...pagination.value
    }
    const { data: { records, total } } = await getKnowledge(articleParams)
    articleList.value = records
    pagination.value.total = total
}

// 分页改变
const handlePagination = () => {
    // console.log(pagination.value)  // 页面选择当前页码, 分页数据会自动更新 v-model:current-page="pagination.currentPage"
    getArticleList()
}

// 点击查看详情
const router = useRouter()
const showDetail = (id) => {
    router.push(`/knowledge/article/${id}`)
}

</script>

<style lang="scss" scoped>
.knowledge-container {
    background: linear-gradient(135deg, #fafbfc 0%, #f7f9fc 50%, #f2f6fa 100%);

    .flex-box {
        display: flex;
        align-items: center;

        span {
            margin-left: 10px;
        }
    }

    .header-section {
        background: linear-gradient(135deg, #f59e0b 0%, #8b5cf6 100%);
        color: white;
        padding: 48px;

        .header-content {
            display: flex;
            align-items: center;
            gap: 12px;
        }
    }

    .content {
        display: flex;
        gap: 20px;
        margin: 0 auto;
        width: 1200px;
        padding: 20px;

        .recommend-section {
            width: 280px;
            background: white;
            border-radius: 12px;
            box-shadow: 0 2px 10px rgba(0, 0, 0, 0.08);
            padding: 15px;
            height: 420px;

            .section-title {
                font-size: 12;
                font-weight: 600;
                color: #374151;
                margin-bottom: 10px;
                display: flex;
                align-items: center;
                gap: 5px;
            }

            .recommend-list {
                display: flex;
                flex-direction: column;
                gap: 1rem;

                .recommend-item {
                    border-left: 4px solid #f59e0b;
                    padding-left: 10px;
                    cursor: pointer;

                    .read-count {
                        margin-top: 10px;
                        font-size: 12px;
                        color: #6b7280;
                        display: flex;
                        align-items: center;
                        gap: 10px;
                    }
                }
            }
        }

        .article-list {
            flex: 1;

            .article-item {
                background: white;
                border-radius: 12px;
                box-shadow: 0 2px 10px rgba(0, 0, 0, 0.08);
                padding: 15px;
                margin-bottom: 20px;
                display: flex;

                .info {
                    margin-left: 20px;

                    .title {
                        display: flex;
                        align-items: center;
                        gap: 10px;
                    }
                }
            }
        }
    }

    .pagination-wrapper {
        display: flex;
        justify-content: center;
        padding-bottom: 30px;
    }
}
</style>