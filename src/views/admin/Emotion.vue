<template>
    <div>
        <PageHead title="情感日志" />
        <TableSearch :formItem="formItem" @search="handleSearch" />
        <el-table :data="tableData" style="width:100%;margin-top:15px">
            <el-table-column prop="id" label="ID" width="80" />
            <el-table-column label="会话ID" width="100">
                <template #default="scope">
                    <el-avatar> {{ scope.row.nickname }} </el-avatar>
                </template>
            </el-table-column>
            <el-table-column prop="diaryDate" label="记录日期" width="120" />
            <el-table-column label="情绪评分" width="280">
                <template #default="scope">
                    <el-rate v-model="scope.row.moodScore" :max="10" disabled show-score />
                </template>
            </el-table-column>
            <el-table-column label="生活指标" width="180">
                <template #default="scope">
                    <div>
                        <p>睡眠：{{ scope.row.sleepQuality }} / 5</p>
                        <p>压力：{{ scope.row.stressLevel }} / 5</p>
                    </div>
                </template>
            </el-table-column>
            <el-table-column prop="emotionTriggers" label="情绪触发因素" width="200" />
            <el-table-column prop="diaryContent" label="日记内容" />
            <el-table-column label="操作" width="160">
                <template #default="scope">
                    <el-button type="primary" text @click="handleDetail(scope.row)">详情</el-button>
                    <el-button type="danger" text @click="handleDelete(scope.row)">删除</el-button>
                </template>
            </el-table-column>
        </el-table>
        <el-pagination layout="prev, pager, next" :total="pagination.total" :page-size="pagination.size"
            v-model:current-page="pagination.current" @current-change="handleSearch" style="margin-top:20px" />

        <el-dialog v-model="dialogVisible" title="情绪日志详情" width="50%" :close-on-click-modal="false">
            <div class="detail-content">
                <el-descriptions title="用户信息" :column="2" border class="detail-section">
                    <el-descriptions-item label="用户名" label-align="left" align="left">{{ dialogData.username }}</el-descriptions-item>
                    <el-descriptions-item label="昵称" label-align="left" align="left">{{ dialogData.nickname }}</el-descriptions-item>
                    <el-descriptions-item label="用户ID" label-align="left" align="left">{{ dialogData.userId }}</el-descriptions-item>
                    <el-descriptions-item label="记录日期" label-align="left" align="left">{{ dialogData.diaryDate }}</el-descriptions-item>
                </el-descriptions>
                <el-descriptions title="情绪状态" :column="2" border class="detail-section">
                    <el-descriptions-item label="情绪评分" label-align="left" align="left">
                        <el-rate v-model="dialogData.moodScore" :max="10" disabled show-score />
                    </el-descriptions-item>
                    <el-descriptions-item label="主要情绪" label-align="left" align="left">
                        <el-tag :type="getEmotionTagType(dialogData.dominantEmotion)" size="small">{{
                            dialogData.dominantEmotion
                        }}</el-tag>
                    </el-descriptions-item>
                    <el-descriptions-item label="睡眠质量" label-align="left" align="left">
                        {{ dialogData.sleepQuality }} / 5
                    </el-descriptions-item>
                    <el-descriptions-item label="压力水平" label-align="left" align="left">
                        {{ dialogData.stressLevel }} / 5
                    </el-descriptions-item>
                </el-descriptions>
                <el-descriptions title="日记内容" :column="1" border class="detail-section">
                    <el-descriptions-item label="情绪触发因素" label-align="left" align="left">
                        {{ dialogData.emotionTriggers }}
                    </el-descriptions-item>
                    <el-descriptions-item label="日记内容" label-align="left" align="left">
                        {{ dialogData.diaryContent }}
                    </el-descriptions-item>
                </el-descriptions>
                <div v-if="dialogData.hasAiEmotionAnalysis">
                    <el-descriptions title="AI情绪分析结果" :column="2" border class="detail-section">
                        <el-descriptions-item label="主要情绪" label-align="left" align="left">
                            <el-tag :type="getAiEmotionTagType(aiEmotionAnalysis.primaryEmotion)" size="small">{{
                                aiEmotionAnalysis.primaryEmotion }}</el-tag>
                        </el-descriptions-item>
                        <el-descriptions-item label="情绪强度" label-align="left" align="left">
                            <el-progress :percentage="aiEmotionAnalysis.emotionScore"
                                :color="getEmotionScoreColor(aiEmotionAnalysis.emotionScore)" />
                        </el-descriptions-item>
                        <el-descriptions-item label="风险等级" label-align="left" align="left">
                            <el-tag :type="getRiskLevelTagType(aiEmotionAnalysis.riskLevel)" size="small">{{
                                getRiskLevelText(aiEmotionAnalysis.riskLevel) }}</el-tag>
                        </el-descriptions-item>
                        <el-descriptions-item label="情绪性质" label-align="left" align="left">
                            <el-tag :type="aiEmotionAnalysis.isNegative ? 'danger' : 'success'" size="small">{{
                                aiEmotionAnalysis.isNegative ? '负面情绪' : '正面情绪' }}</el-tag>
                        </el-descriptions-item>
                    </el-descriptions>
                    <div class="ai-analysis-result">
                        <div class="ai-suggestion-section">
                            <h5>专业建议</h5>
                            <div class="suggestion-content">{{ aiEmotionAnalysis.suggestion }}</div>
                        </div>
                        <div class="ai-risk-section">
                            <h5>风险描述</h5>
                            <div class="risk-content">{{ aiEmotionAnalysis.riskDescription }}</div>
                        </div>
                        <div class="ai-improvements-section">
                            <h5>改善建议</h5>
                            <ul class="improvement-list">
                                <li v-for="item in aiEmotionAnalysis.improvementSuggestions" :key="item">{{ item }}</li>
                            </ul>
                        </div>
                    </div>
                </div>
                <el-descriptions title="时间信息" :column="2" border class="detail-section" style="margin-top: 24px;">
                    <el-descriptions-item label="创建时间" label-align="left" align="left">
                        {{ dialogData.createdAt }}
                    </el-descriptions-item>
                    <el-descriptions-item label="更新时间" label-align="left" align="left">
                        {{ dialogData.updatedAt }}
                    </el-descriptions-item>
                </el-descriptions>
            </div>
            <template #footer>
                <div class="dialog-footer">
                    <el-button @click="dialogVisible = false">关闭</el-button>
                </div>
            </template>
        </el-dialog>
    </div>
</template>

<script lang="ts" setup>
defineOptions({
    name: "Emotion"
})
import PageHead from '@/components/PageHead.vue';
import TableSearch from '@/components/TableSearch.vue';
import { type formItemInter } from '@/type/index'
import { getEmotionDiaryPage, deleteEmotionDiary } from '@/api/admin'
import { ElMessage, ElMessageBox } from 'element-plus'
import { ref, reactive, onMounted } from 'vue'

const formItem = ref<formItemInter[]>([
    { label: '用户ID', prop: 'userId', type: 'input', placeholder: '请输入用户ID' },
    { label: '情绪评分', prop: 'moodScoreRange', type: 'select', placeholder: '请选择评分范围', options: [{ label: '低分 (1-3)', value: '1-3' }, { label: '中分 (4-6)', value: '4-6' }, { label: '高分 (7-10)', value: '7-10' }] },
])

// 分页参数
const pagination = reactive({
    current: 1,
    size: 6,
    total: 0
})

// 表格数据
const tableData = ref()

const handleSearch = async (formData: any) => {
    const params = { ...formData, ...pagination }
    const { data: { records, total } } = await getEmotionDiaryPage(params)
    pagination.total = total
    tableData.value = records
}

onMounted(() => {
    handleSearch({})
})

// 查看详情
const dialogVisible = ref(false)
const dialogData = ref()
const aiEmotionAnalysis = ref()
const handleDetail = (row: any) => {
    dialogVisible.value = true
    dialogData.value = row
    console.log(dialogData.value.hasAiEmotionAnalysis)
    if (dialogData.value.hasAiEmotionAnalysis) {
        aiEmotionAnalysis.value = JSON.parse(dialogData.value.aiEmotionAnalysis)
    }

}

// 删除情绪日志
const handleDelete = (row: any) => {
    ElMessageBox.confirm(
        `确定要删除该情绪日志吗？`,
        '删除确认',
        {
            confirmButtonText: '确认',
            cancelButtonText: '取消',
            type: 'info'
        }
    ).then(async () => {
        await deleteEmotionDiary(row.id)
        ElMessage.success('删除成功')
        handleSearch({})
    }).catch(() => {
        ElMessage.info('已取消删除')
    })
}

// 标签、进度条颜色的映射
const getEmotionTagType = (emotion: string) => {
    const emotionTypes = {
        '开心': 'success',
        '平静': 'info',
        '兴奋': 'warning',
        '愤怒': 'danger',
        '悲伤': 'info',
        '焦虑': 'warning'
    }
    return (emotionTypes as Record<string, string>)[emotion] || 'info'
}

const getAiEmotionTagType = (emotion: string) => {
    const emotionTagMap = {
        '开心': 'success',
        '平静': 'success',
        '兴奋': 'warning',
        '满足': 'success',
        '愤怒': 'danger',
        '悲伤': 'info',
        '焦虑': 'warning',
        '恐惧': 'danger',
        '沮丧': 'info',
        '压力': 'warning'
    }
    return (emotionTagMap as Record<string, string>)[emotion] || 'info'
}

const getEmotionScoreColor = (score: number) => {
    if (score >= 80) return '#f56c6c'
    if (score >= 60) return '#e6a23c'
    if (score >= 40) return '#909399'
    return '#67c23a'
}

const getRiskLevelTagType = (riskLevel: number) => {
    const riskTagMap = {
        0: 'success',
        1: 'info',
        2: 'warning',
        3: 'danger'
    }
    return (riskTagMap as Record<number, string>)[riskLevel] || 'info'
}

const getRiskLevelText = (riskLevel: number) => {
    const riskTextMap = {
        0: '正常',
        1: '关注',
        2: '预警',
        3: '危机'
    }
    return (riskTextMap as Record<number, string>)[riskLevel] || '未知风险等级'
}


</script>

<style scoped>
.detail-content {
    .detail-section {
        margin-bottom: 24px;

        h4 {
            margin: 0 0 16px 0;
            color: #303133;
            font-size: 16px;

            i {
                margin-right: 8px;
                color: #409eff;
            }
        }
    }
}

/* AI分析相关样式 */
.ai-analysis-status {
    .ai-status-tag {
        margin-bottom: 4px;

        i {
            margin-right: 4px;
        }
    }

    .ai-analysis-preview {
        font-size: 11px;
        color: #909399;
        margin-top: 2px;
    }
}

.ai-analysis-result {

    .ai-keywords-section,
    .ai-suggestion-section,
    .ai-risk-section,
    .ai-improvements-section {
        margin-top: 16px;
        padding: 12px;
        background-color: #f8f9fa;
        border-radius: 4px;

        h5 {
            margin: 0 0 8px 0;
            color: #606266;
            font-size: 14px;
            font-weight: 600;

            i {
                margin-right: 6px;
                color: #909399;
            }
        }
    }

    .keywords-container {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;

        .keyword-tag {
            background-color: #e1f3d8;
            color: #67c23a;
            border-color: #b3d8a4;
        }
    }

    .suggestion-content,
    .risk-content {
        line-height: 1.6;
        color: #606266;
        background-color: white;
        padding: 8px;
        border-radius: 4px;
        border: 1px solid #ebeef5;
    }

    .improvement-list {
        margin: 0;
        padding-left: 20px;

        li {
            margin-bottom: 4px;
            color: #606266;
            line-height: 1.5;
        }
    }

    .ai-analysis-meta {
        margin-top: 16px;
        padding-top: 12px;
        border-top: 1px solid #ebeef5;

        .analysis-time {
            margin: 0;
            font-size: 12px;
            color: #909399;

            i {
                margin-right: 4px;
            }
        }
    }

    .el-progress {
        .el-progress__text {
            font-size: 12px !important;
        }
    }
}
</style>