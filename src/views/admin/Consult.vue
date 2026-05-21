<template>
    <div>
        <PageHead title="咨询记录" />
        <!-- <el-table :data="tableData" style="width: 100%"> -->
        <el-table :data="tableData">
            <el-table-column label="会话ID" width="120">
                <template #default="scope">
                    <el-avatar>{{ scope.row.userNickname }}</el-avatar>
                </template>
            </el-table-column>
            <el-table-column label="咨询内容">
                <template #default="scope">
                    <div class="sessionTitle">{{ scope.row.sessionTitle }}</div>
                    <div class="sessionContent">{{ scope.row.lastMessageContent }}</div>
                </template>
            </el-table-column>
            <el-table-column prop="messageCount" label="消息数" width="70" />
            <el-table-column prop="lastMessageTime" label="时间" width="110" />
            <el-table-column label="操作" width="110">
                <template #default="scope">
                    <el-button type="primary" text @click="showDetail(scope.row)">详情</el-button>
                </template>
            </el-table-column>
        </el-table>
        <el-pagination layout="prev, pager, next" :total="pagination.total" :page-size="pagination.size"
            v-model:current-page="pagination.currentPage" @current-change="handleSearch" style="margin-top:20px" />

        <el-dialog v-model="visibleDialog" title="咨询会话详情" width="70%" :close-on-click-modal="false">
            <div class="session-detail">
                <div class="detail-header">
                    <div class="detail-row">
                        <span class="detail-label">用户：</span>
                        <span class="detail-value">{{ rowData.userNickname }}</span>
                    </div>
                    <div class="detail-row">
                        <span class="detail-label">开始时间：</span>
                        <span class="detail-value">{{ rowData.startedAt }}</span>
                    </div>
                    <div class="detail-row">
                        <span class="detail-label">消息数：</span>
                        <span class="detail-value">{{ rowData.messageCount }}</span>
                    </div>
                </div>
                <div class="messages-container">
                    <div class="messages-header">
                        <h4>对话记录</h4>
                    </div>
                    <div class="messages-list" v-loading="loadingMessages">
                        <div v-for="item in messages" :key="item.id" class="message-item"
                            :class="item.senderType === 1 ? 'user-message' : 'ai-message'">
                            <div class="message-header">
                                <span class="sender">{{ item.senderTypeDesc }}</span>
                                <span class="time">{{ item.createdAt }}</span>
                            </div>
                            <div class="message-content">{{ item.content }}</div>
                        </div>
                    </div>
                </div>
            </div>
            <template #footer>
                <div class="dialog-footer">
                    <el-button @click="visibleDialog = false">关闭</el-button>
                </div>
            </template>
        </el-dialog>
    </div>
</template>

<script lang="ts" setup>
defineOptions({
    name: "Consult"
})
import PageHead from '@/components/PageHead.vue'
import { getConsultation, getConsultationMessages } from '@/api/admin'
import { ref, onMounted, reactive } from 'vue'

const tableData = ref()
const pagination = reactive({
    currentPage: 1, // 当前页码
    size: 10, // 单页数据量
    total: 0 // 数据总条数
})

const handleSearch = async () => {
    const { data: { records, total } } = await getConsultation(pagination)
    console.log(records)
    // console.log(total)
    tableData.value = records
    pagination.total = total
    // console.log(pagination)
}

onMounted(async () => {
    handleSearch()
})

// 展示详情
const visibleDialog = ref(false) // 弹窗是否可见
const rowData = ref() // 弹窗表头数据
const messages = ref() // 会话列表
const loadingMessages = ref(false) // 加载中
const showDetail = async (row: any) => {
    visibleDialog.value = true // 弹窗可见
    // console.log(row)
    rowData.value = row // 弹窗表头数据
    // console.log(rowData.value)
    loadingMessages.value = true // 加载中状态
    const { data } = await getConsultationMessages(row.id)
    messages.value = data // 会话列表
    loadingMessages.value = false // 加载中状态结束
    // console.log(messages.value)
}

</script>

<style scoped>
.sessionTitle {
    font-size: 13px;
    font-weight: bold;
    color: #333;
}

.sessionContent {
    font-size: 10px;
    color: #666;
}

.session-detail {
    max-height: 70vh;
    overflow-y: auto;

    .detail-header {
        margin-bottom: 20px;
        padding: 16px;
        background: #f8f9fa;
        border-radius: 8px;
        border: 1px solid #e9ecef;
    }

    .detail-row {
        display: flex;
        align-items: center;
        margin-bottom: 8px;

        :last-child {
            margin-bottom: 0;
        }

        .detail-label {
            font-weight: 500;
            color: #495057;
            min-width: 80px;
            margin-right: 8px;
        }

        .detail-value {
            color: #333;
        }
    }
}

.messages-container {
    margin-top: 20px;

    .messages-header {
        margin-bottom: 16px;

        h4 {
            margin: 0;
            color: #333;
            font-size: 16px;
            font-weight: 500;
        }
    }

    .messages-list {
        max-height: 400px;
        overflow-y: auto;
        border: 1px solid #e9ecef;
        border-radius: 8px;
        padding: 16px;
        background: #fff;

        .message-item {
            margin-bottom: 12px;
            padding: 12px;
            border-radius: 8px;
            background: #f8f9fa;
            border: 1px solid #e9ecef;

            :last-child {
                margin-bottom: 0;
            }

            &.user-message {
                background: #e8f4fd;
            }

            &.ai-message {
                background: #f0f9f0;
            }
        }

        .message-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 8px;

            .sender {
                font-weight: 500;
                color: #333;
                display: flex;
                align-items: center;
                gap: 4px;
            }

            .time {
                font-size: 12px;
                color: #999;
            }

            .message-content {
                color: #333;
                line-height: 1.6;
                white-space: pre-wrap;
                margin-top: 8px;
                font-size: 14px;
            }
        }
    }
}
</style>