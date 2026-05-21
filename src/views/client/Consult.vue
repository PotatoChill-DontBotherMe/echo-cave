<template>
    <div class="consultation-container">
        <!-- 左侧区域 -->
        <div class="sidebar">
            <!-- 标题区域 -->
            <div class="ai-assistant-info">
                <div class="breathing-circle">
                    <el-image :src="robotIcon" class="robot-icon"></el-image>
                </div>
                <div class="assistant-name">Echo Cave</div>
                <div class="online-status">
                    <div class="status-dot"></div>
                    在线服务中
                </div>
            </div>
            <!-- 情绪花园区域 -->
            <div class="emotion-garden" v-if="emotionResult">
                <!-- 左上角"情绪花园"标题 -->
                <div class="garden-header">
                    <div class="garden-title">情绪花园</div>
                </div>
                <!-- 情绪分析气泡 -->
                <div class="emotion-info">
                    <div class="emotion-name">{{ emotionResult.primaryEmotion }}</div>
                    <div class="emotion-score">{{ emotionResult.emotionScore }}</div>
                </div>
                <!-- 情绪分析信息区 -->
                <div class="warm-tips">
                    <!-- 今日情绪  消极/积极 -->
                    <div class="emotion-status-text">
                        <span class="status-label">今日情绪</span>
                        <span class="status-emotion">{{ emotionResult.isNegative ? '消极' : '积极' }}</span>
                    </div>
                    <!-- 情绪强度 -->
                    <div class="emotion-intensity">
                        <span class="intensity-dots">
                            <span class="dot" v-for="item in 3" :key="item"
                                :class="{ 'active': item <= getEmotionIntensity(emotionResult.emotionScore) }"></span>
                        </span>
                        <span class="intensity-text">{{ getEmotionIntensityText(emotionResult.riskLevel) }}</span>
                    </div>
                    <!-- 给你的小建议, 接口返回了suggestion才显示, 但是静态定义了-->
                    <div class="warm-suggestion" v-if="emotionResult">
                        <span class="suggestion-icon">💝</span>
                        <span class="suggestion-content">
                            <div class="suggestion-title">给你的小建议</div>
                            <div class="suggestion-text">{{ emotionResult.suggestion }}</div>
                        </span>
                    </div>
                    <!-- 治愈小行动 improvementSuggestions有内容才显示, 静态定义为空数组-->
                    <div class="healing-actions"
                        v-if="emotionResult && emotionResult.improvementSuggestions && emotionResult.improvementSuggestions.length > 0">
                        <div class="actions-title">治愈小行动</div>
                        <div class="actions-list">
                            <div class="action-item" v-for="item in emotionResult.improvementSuggestions" :key="item">
                                <div class="action-icon">✨</div>
                                <div class="action-text">{{ item }}</div>
                            </div>
                        </div>
                    </div>
                    <!-- 危险提醒, 只有在 强烈+消极情绪 显示 -->
                    <div class="risk-notice" v-if="emotionResult.isNegative && emotionResult.riskLevel > 1">
                        <div class="notice-icon">🤗</div>
                        <div class="notice-content">
                            <div class="notice-title">危险提醒</div>
                            <div class="notice-text">{{ emotionResult.riskDescription }}</div>
                        </div>
                    </div>
                </div>
            </div>
            <!-- 历史会话区域 -->
            <div class="session-history">
                <div class="session-title">
                    <h4>历史会话记录</h4>
                </div>
                <!-- 有历史会话 -->
                <template v-if="haveHistorySession">
                    <div class="session-list">
                        <div class="session-item" v-for="session in historySessionList" :key="session.id"
                            @click="handleClickSession(session)">
                            <div class="session-info">
                                <div class="session-title">
                                    <span>{{ session.sessionTitle }}</span>
                                    <div class="session-meta">
                                        <span class="session-time">{{ session.startedAt }}</span>
                                    </div>
                                    <div class="session-preview">
                                        <p>{{ session.lastMessageContent }}</p>
                                    </div>
                                    <div class="session-stats">
                                        <span>
                                            <el-icon>
                                                <ChatRound />
                                            </el-icon>
                                            {{ session.messageCount }}
                                        </span>
                                        <span>
                                            <el-icon>
                                                <Clock />
                                            </el-icon>
                                            {{
                                                session.durationMinutes > 60 ? Math.round(session.durationMinutes / 60) +
                                                    '小时' : session.durationMinutes + '分钟'
                                            }}
                                        </span>
                                    </div>
                                </div>
                                <div class="session-actions">
                                    <el-button text type="danger" @click.stop="handleDeleteSession(session.id)">
                                        <el-icon>
                                            <DeleteFilled />
                                        </el-icon>
                                    </el-button>
                                </div>
                            </div>
                        </div>
                    </div>
                </template>
                <!-- 无历史会话 -->
                <template v-else>
                    <p class="no-sessions-text">暂无历史会话记录</p>
                </template>
            </div>
        </div>
        <!-- 会话区域 -->
        <div class="chat-main">
            <div class="chat-header">
                <div class="header-left">
                    <div class="chat-avatar">
                        <el-image :src="heartIcon" class="heart-icon"></el-image>
                    </div>
                    <div class="chat-info">
                        <h2>Echo Cave</h2>
                        <p>您的心理咨询助手</p>
                    </div>
                </div>
                <el-button circle @click="createFrontedTempSession">
                    <el-icon>
                        <Plus />
                    </el-icon>
                </el-button>
            </div>
            <div class="chat-messages">
                <!-- 首次聊天 -->
                <div class="message-item ai-message" v-if="messages.length === 0">
                    <div class="message-avatar">
                        <el-image :src="robotIcon" class="robot-icon"></el-image>
                    </div>
                    <div class="message-content">
                        <div class="message-bubble">
                            <p>您好！我是Echo Cave，您的心理健康助手。很高兴陪伴您，为您提供温暖的心理支持。请告诉我，今天您感觉怎么样？有什么想要分享的吗？</p>
                        </div>
                        <div class="message-time">
                            <p>刚刚</p>
                        </div>
                    </div>
                </div>
                <!-- 当前正式会话的聊天消息 -->
                <div class="message-item" v-for="message in messages" :key="message.id"
                    :class="message.senderType === 1 ? 'user-message' : 'ai-message'">
                    <div class="message-avatar">
                        <el-image :src="userIcon" style="width: 18px; height: 18px;"
                            v-if="message.senderType === 1"></el-image>
                        <el-image :src="robotIcon" style="width: 18px; height: 18px;"
                            v-if="message.senderType === 2"></el-image>
                    </div>
                    <div class="message-content">
                        <div class="message-bubble">
                            <!-- AI思考中 -->
                            <div v-if="isAiTyping && !message.content" class="typing-indicator">
                                <span class="typing-dot"></span>
                                <span class="typing-dot"></span>
                                <span class="typing-dot"></span>
                            </div>
                            <!-- AI请求错误 -->
                            <div v-else-if="message.isError" class="error-message">
                                <p>{{ message.content }}</p>
                            </div>
                            <!-- AI正常输出, 包含Markdown格式, 需要调整渲染样式 -->
                            <div v-else-if="message.senderType === 2">
                                <MarkdownRenderer :content="message.content" :isAiMessage="true" />
                            </div>
                            <!-- 用户正常输出 -->
                            <div v-else>
                                <p v-html="formatUserMessage(message.content)"></p>
                            </div>
                        </div>
                        <div class="message-time">
                            <p>{{ message.createdAt }}</p>
                        </div>
                    </div>
                </div>
            </div>
            <div class="chat-input">
                <div class="input-container">
                    <el-input v-model="inputMessage" type="textarea" :rows="3" placeholder="请输入您想要分享的内容"
                        @keydown="handleKeydown" :maxlength="500"></el-input>
                    <div class="input-footer">
                        <span>按Enter发送, shift+Enter换行</span>
                        <span>{{ inputMessage.length }}/500</span>
                    </div>
                </div>
                <el-button type="primary" class="send-btn" @click="sendMessage">
                    <el-icon>
                        <Promotion />
                    </el-icon>
                </el-button>
            </div>
        </div>
    </div>
</template>

<script setup>
defineOptions({
    name: "Consult"
})
import robotIcon from '@/assets/images/robot-fill.png'
import heartIcon from '@/assets/images/like.png'
import userIcon from '@/assets/images/users.png'
import MarkdownRenderer from '@/components/MarkdownRenderer.vue'
import { startNewSession, getHistorySessionList, deleteHistorySession, getHistorySessionMessages, getEmotionResult } from '@/api/client'
import { ElMessage } from 'element-plus'
import { ref, reactive, onMounted } from 'vue'
import { fetchEventSource } from '@microsoft/fetch-event-source'

onMounted(() => {
    createFrontedTempSession()
    getHistorySessionPage()
})


// 当前会话对象
const currentSession = ref()

// 历史聊天消息
const messages = ref([])

// 输入框的消息
const inputMessage = ref('')

// AI是否在发送信息
const isAiTyping = ref(false)

// 情绪分析结果
const emotionResult = ref()

// 前端临时会话,如果没有发送消息,不会请求后端,则不保存会话
const createFrontedTempSession = async () => {
    const TempSession = {  // 临时会话对象
        sessionId: `tempS_${Date.now()}`,
        status: 'TEMP',
        sessionTitle: '临时会话'
    }
    messages.value = [] // 清空历史消息
    currentSession.value = TempSession // 给到当前会话对象
    initEmotionResult() // 初始化情绪花园数据
}

// 发送消息
const sendMessage = async () => {
    if (isAiTyping.value) { // AI正在回复
        ElMessage.warning('请等待回答结束')
        return
    }
    if (!inputMessage.value.trim()) { // 输入框为空
        inputMessage.value = ''
        ElMessage.warning('请输入内容')
        return
    }
    if (currentSession.value.status === 'TEMP') {       // 是临时会话 
        const messageToSend = inputMessage.value
        inputMessage.value = ''
        await upgradeToPersistentSession(messageToSend)
        startAiResponse(currentSession.value.sessionId, messageToSend) // 开始流式对话
    } else {                                            // 是正式对话(继续历史对话)
        const messageToSend = inputMessage.value
        inputMessage.value = '' // 清空输入框
        messages.value.push({ // 给本条消息设置信息,存入消息变量
            id: Date.now(),
            senderType: 1,
            content: messageToSend,
            createdAt: new Date().toLocaleString()
        })
        startAiResponse(currentSession.value.sessionId, messageToSend) // 开始流式对话
    }
}

const historySessionList = ref([])
const haveHistorySession = ref(false) // 是否有历史会话记录
// 获取历史会话记录列表   挂载时\创建新对话时调用
const getHistorySessionPage = async () => {
    const { data: { records } } = await getHistorySessionList({
        PageNum: 1,
        PageSize: 10
    })
    historySessionList.value = records
    haveHistorySession.value = !!records
}

// 删除历史会话记录
const handleDeleteSession = async (sessionId) => {
    await deleteHistorySession(sessionId) // 删除接口不会清空messages.value
    // console.log(messages.value, '删除接口后')
    await createFrontedTempSession()
    await getHistorySessionPage()
    // console.log(messages.value, '删除后, 消息列表为空')
    // console.log(inputMessage.value, '删除后输入框内容')
    ElMessage.success('删除成功')
}

// 点击历史会话记录,获取此次会话的消息列表(聊天记录)
const handleClickSession = async (session) => {
    const sessionData = {
        sessionId: 'session_' + session.id,
        sessionTitle: session.sessionTitle,
        status: 'ACTIVE'
    }
    currentSession.value = sessionData
    const { data } = await getHistorySessionMessages(session.id)
    messages.value = data
    await loadEmotionResult(currentSession.value.sessionId)
    console.log('此次会话的信息', sessionData)
    console.log('此次会话的消息列表', messages.value)
}

// 临时会话转为正式会话
const upgradeToPersistentSession = async (msgToSend) => {
    currentSession.value.sessionTitle = '历史对话 ' + new Date().toLocaleString()
    const params = {
        initialMessage: msgToSend,
        sessionTitle: currentSession.value.sessionTitle
    }
    const { data: { sessionId, status } } = await startNewSession(params)
    const sessionData = {
        sessionId: sessionId,
        sessionTitle: currentSession.value.sessionTitle,
        status: status
    }
    currentSession.value = sessionData // 给到当前会话对象
    getHistorySessionPage() // 刷新历史会话记录列表
    messages.value.push({ // 给第一条消息设置信息,存入消息变量
        id: Date.now(),
        senderType: 1,
        content: msgToSend,
        createdAt: new Date().toLocaleString()
    })
}

// AI回复消息
const controller = new AbortController()  // 控制请求的中断
const startAiResponse = (sessionId, userMessage) => {
    isAiTyping.value = true
    // 给即将生成的AI回复创建一个占位,即三个点的加载效果
    const AiMessage = {
        id: Date.now(),
        senderType: 2,
        content: '',
        createdAt: '生成回答中'
    }
    messages.value.push(AiMessage)  // 先将占位符添加到消息列表, 但实际的消息 id, createdAt等数据 会根据服务器返回的 id, createdAt等数据 来更新
    // 上面这行目的是在消息列表中显示占位符, 等待服务器回复, 再更新占位符内容, 实际上, 服务器回复的内容会直接替换占位符, 本身也会自己落库推进messages
    fetchEventSource('/api/psychological-chat/stream', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'token': localStorage.getItem('token'),
            'Accept': 'text/event-stream'
        },
        body: JSON.stringify({
            sessionId,
            userMessage
        }),
        signal: controller.signal,
        // 建立连接时触发
        onopen: (res) => {
            // console.log(res) 
        },
        // 接收消息时触发
        onmessage: async (event) => {
            // console.log(event.data)
            const RawMessage = event.data.trim()
            const ParseMessage = JSON.parse(RawMessage)
            const eventType = event.event // SSE 中用于标识事件类型的字段。服务器可能会发送不同类型的事件（例如 "message"表示普通数据，"done"表示结束）
            const AiMessage = messages.value[messages.value.length - 1] // AiMessage是数组元素的浅拷贝引用，如果是对象，修改其属性会影响原数组。
            if (eventType === 'message') {  // 普通数据, 追加内容
                AiMessage.content += ParseMessage.data.content
                // console.log(AiMessage)
            } else if (eventType === 'done') { // done事件, 服务器主动关闭连接
                AiMessage.createdAt = new Date().toLocaleString()  // 更新页面上的显示时间
                isAiTyping.value = false
                await loadEmotionResult(sessionId)
                controller.abort()  // 这行会触发 onclose！
            } else if (eventType === 'error') { // error事件, 服务端主动返回的业务错误（如鉴权失败、参数错误）
                isAiTyping.value = false
                AiMessage.content = ParseMessage.msg
                controller.abort()
            }
        },
        // 连接错误时触发,连接层面的网络错误（如网络断开、CORS问题、服务器崩溃）
        onerror: (err) => {
            isAiTyping.value = false;
            AiMessage.content = '网络连接错误'
            controller.abort()
        },
        // 连接关闭时触发, 包括 onerror后 和 onmessage主动abort 后
        onclose: () => {
            console.log('连接关闭')
        }
    })
}

// 情绪花园部分
// 初始化情绪花园数据, 用于初始的前端临时会话
const initEmotionResult = () => {
    emotionResult.value = {
        primaryEmotion: '未知',
        emotionScore: 50,
        isNegative: false,
        suggestion: '可以试着分享更多感受',
        riskLevel: 1,
        improvementSuggestions: []
        // improvementSuggestions: ['好好吃饭','多运动','多休息']
    }
}

// 获取情绪分析结果并给emotionResult赋值
const loadEmotionResult = async (sessionId) => {
    if (!sessionId.toString().startsWith('session_')) {
        sessionId = 'session_' + sessionId
    }
    const { data } = await getEmotionResult(sessionId)
    emotionResult.value = data
    console.log('情绪分析结果', data)
}

// 判断情绪强度  代码不用 else if : 减少嵌套，逻辑更线性
const getEmotionIntensity = (emotionScore) => {
    if (emotionScore > 66) return 3
    if (emotionScore > 33) return 2
    return 1
}

// 情绪强度文本
const getEmotionIntensityText = (riskLevel) => {
    switch (riskLevel) {
        case 0:
            return '正常'
        case 1:
            return '关注'
        case 2:
            return '预警'
        case 3:
            return '危机'
        default:
            return '未知风险'
    }
}

// 处理键盘事件
const handleKeydown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { // !e.shiftKey判断没有按下 Shift 键。
        e.preventDefault() // 防止Enter默认行为: textarea换行
        sendMessage()
    }
}

// 处理用户消息的换行
const formatUserMessage = (message) => {
    return message.replace(/\n/g, '<br>')
}


</script>

<style lang="scss" scoped>
.consultation-container {
    margin: 0 auto;
    width: 1200px;
    display: flex;
    gap: 20px;
    padding: 20px;

    .sidebar {
        width: 320px;

        .ai-assistant-info {
            margin-bottom: 20px;
            background: linear-gradient(135deg, rgba(255, 255, 255, 0.9) 0%, rgba(255, 252, 248, 0.95) 100%);
            border-radius: 16px;
            padding: 16px;
            box-shadow: 0 8px 32px rgba(251, 146, 60, 0.06), 0 2px 8px rgba(0, 0, 0, 0.04);
            border: 1px solid rgba(251, 146, 60, 0.08);
            backdrop-filter: blur(10px);
            transition: all 0.3s ease;

            .breathing-circle {
                width: 60px;
                height: 60px;
                background: linear-gradient(135deg, #fb923c 0%, #f59e0b 100%);
                border-radius: 50%;
                display: flex;
                align-items: center;
                justify-content: center;
                margin: 0 auto 12px;
                animation: breathing 4s ease-in-out infinite;
                box-shadow: 0 6px 24px rgba(251, 146, 60, 0.25);
                position: relative;

                .robot-icon {
                    width: 25px;
                    height: 25px;
                }
            }

            .assistant-name {
                font-size: 16px;
                font-weight: 700;
                background: linear-gradient(135deg, #fb923c, #f59e0b);
                -webkit-background-clip: text;
                -webkit-text-fill-color: transparent;
                text-align: center;
                background-clip: text;
                margin: 0 0 12px;
            }

            .online-status {
                display: flex;
                align-items: center;
                justify-content: center;
                color: #059669;
                font-size: 12px;
                font-weight: 600;

                .status-dot {
                    width: 8px;
                    height: 8px;
                    background: #059669;
                    border-radius: 50%;
                    margin-right: 8px;
                    animation: pulse 2s infinite;
                    box-shadow: 0 0 8px rgba(5, 150, 105, 0.4);
                }
            }
        }

        .session-history {
            background: white;
            border-radius: 16px;
            padding: 16px;
            box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
            margin-bottom: 20px;
            min-height: 250px;
            display: flex;
            flex-direction: column;

            .section-title {
                font-size: 16px;
                font-weight: 600;
                color: #333;
                margin: 0 0 16px;
                display: flex;
                align-items: center;
                justify-content: space-between;

            }

            .session-list {
                overflow-y: auto;
                max-height: 200px;
                scrollbar-width: thin;
                scrollbar-color: rgba(64, 150, 255, 0.3) transparent;

                .session-item {
                    position: relative;
                    display: flex;
                    align-items: flex-start;
                    gap: 12px;
                    padding: 12px;
                    margin-bottom: 8px;
                    border-radius: 12px;
                    cursor: pointer;
                    transition: all 0.3s ease;
                    border: 2px solid transparent;

                    &:hover {
                        background: #f8f9ff;
                        border-color: #e6f0ff;
                    }

                    &.active {
                        background: #e6f0ff;
                        border-color: #4096ff;
                    }

                    .session-info {
                        flex: 1;

                        .session-title {
                            font-weight: 500;
                            font-size: 14px;
                            color: #333;
                            margin-bottom: 4px;
                            white-space: nowrap;
                            overflow: hidden;
                            text-overflow: ellipsis;

                            .session-meta {
                                display: flex;
                                align-items: center;
                                gap: 8px;
                                margin-bottom: 6px;

                                .session-time {
                                    font-size: 12px;
                                    color: #999;
                                }
                            }

                            .session-preview {
                                width: 200px;
                                font-size: 12px;
                                color: #666;
                                margin-bottom: 6px;
                                white-space: nowrap;
                                overflow: hidden;
                                text-overflow: ellipsis;
                            }

                            .session-stats {
                                display: flex;
                                align-items: center;
                                gap: 12px;

                                span {
                                    font-size: 12px;
                                    color: #999;
                                    display: flex;
                                    align-items: center;
                                    gap: 4px;
                                }
                            }
                        }

                        .session-actions {
                            position: absolute;
                            top: 10px;
                            right: 12px;
                        }
                    }
                }

            }

            .no-sessions-text {
                text-align: center;
                margin-top: 20px;
                font-size: 15px;
                color: #999;
            }
        }

        .emotion-garden {
            background: linear-gradient(135deg, #fef9e7 0%, #fcf4e6 50%, #f6f0e8 100%);
            border-radius: 20px;
            padding: 16px;
            margin-bottom: 20px;
            box-shadow: 0 8px 32px rgba(252, 244, 230, 0.8);
            border: 1px solid rgba(255, 255, 255, 0.2);
            position: relative;
            overflow: hidden;
            min-height: 300px;

            .garden-header {
                display: flex;
                align-items: center;
                justify-content: space-between;
                margin-bottom: 20px;
                position: relative;
                z-index: 2;

                .garden-title {
                    display: flex;
                    align-items: center;
                    gap: 8px;
                    font-size: 16px;
                    font-weight: 600;
                    color: #8b4513;
                }
            }

            .emotion-info {
                margin: 0 auto;
                width: 80px;
                height: 80px;
                border-radius: 50%;
                display: flex;
                flex-direction: column;
                align-items: center;
                justify-content: center;
                z-index: 10;
                box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
                border: 2px solid rgba(255, 255, 255, 0.8);
                background: linear-gradient(135deg, #ff9a9e 0%, #fecfef 50%, #fecfef 100%);
                color: #fff;

                .emotion-name {
                    font-size: 15px;
                    font-weight: 600;
                    line-height: 1;
                    margin-bottom: 2px;
                }

                .emotion-score {
                    font-size: 14px;
                    font-weight: 700;
                    opacity: 0.9;
                }
            }

            .warm-tips {
                text-align: center;
                margin-bottom: 16px;

                .emotion-status-text {
                    margin-bottom: 12px;

                    .status-label {
                        font-size: 14px;
                        color: #8b7355;
                        margin-right: 8px;
                    }

                    .status-emotion {
                        font-size: 16px;
                        font-weight: 600;
                        padding: 4px 12px;
                        border-radius: 16px;
                        display: inline-block;
                    }
                }

                .emotion-intensity {
                    margin-bottom: 16px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    gap: 8px;

                    .intensity-dots {
                        display: flex;
                        gap: 4px;

                        .dot {
                            width: 8px;
                            height: 8px;
                            border-radius: 50%;
                            background: #e0e0e0;
                            transition: all 0.3s ease;

                            &.active {
                                background: linear-gradient(135deg, #ff9a9e, #fecfef);
                                transform: scale(1.2);
                                box-shadow: 0 2px 8px rgba(255, 154, 158, 0.4);
                            }
                        }
                    }

                    .intensity-text {
                        font-size: 12px;
                        color: #8b7355;
                        font-weight: 500;
                    }
                }

                .warm-suggestion {
                    background: linear-gradient(135deg, rgba(255, 255, 255, 0.95), rgba(255, 255, 255, 0.8));
                    border-radius: 16px;
                    padding: 12px;
                    margin-bottom: 16px;
                    display: flex;
                    align-items: flex-start;
                    gap: 10px;
                    border: 1px solid rgba(255, 255, 255, 0.6);
                    box-shadow: 0 6px 20px rgba(0, 0, 0, 0.08);

                    .suggestion-icon {
                        font-size: 20px;
                        flex-shrink: 0;
                        margin-top: 2px;
                    }

                    .suggestion-content {
                        text-align: left;
                        flex: 1;

                        .suggestion-title {
                            font-size: 14px;
                            font-weight: 600;
                            color: #8b7355;
                            margin-bottom: 6px;
                        }

                        .suggestion-text {
                            font-size: 13px;
                            color: #6b5b47;
                            line-height: 1.5;
                        }
                    }
                }

                .healing-actions {
                    margin-bottom: 16px;

                    .actions-title {
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        gap: 8px;
                        font-size: 14px;
                        font-weight: 600;
                        color: #8b7355;
                        margin-bottom: 16px;
                    }

                    .actions-list {
                        display: flex;
                        flex-direction: column;
                        gap: 10px;

                        .action-item {
                            background: linear-gradient(135deg, rgba(255, 255, 255, 0.9), rgba(255, 255, 255, 0.7));
                            border-radius: 12px;
                            padding: 12px;
                            display: flex;
                            align-items: center;
                            gap: 10px;
                            border: 1px solid rgba(255, 255, 255, 0.5);
                            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.06);
                            text-align: left;

                            .action-icon {
                                font-size: 14px;
                                color: #ffd700;
                                flex-shrink: 0;
                            }

                            .action-text {
                                font-size: 12px;
                                color: #6b5b47;
                                line-height: 1.4;
                                flex: 1;
                            }
                        }
                    }
                }

                .risk-notice {
                    background: linear-gradient(135deg, #fff9e6, #ffeaa7);
                    border-radius: 16px;
                    padding: 16px;
                    display: flex;
                    align-items: flex-start;
                    gap: 12px;
                    border: 1px solid rgba(255, 234, 167, 0.6);
                    box-shadow: 0 6px 20px rgba(255, 234, 167, 0.3);

                    .notice-icon {
                        font-size: 20px;
                        flex-shrink: 0;
                        margin-top: 2px;
                    }

                    .notice-content {
                        flex: 1;

                        .notice-title {
                            font-size: 14px;
                            font-weight: 600;
                            color: #d4840f;
                            margin-bottom: 6px;
                        }

                        .notice-text {
                            font-size: 13px;
                            color: #b8740c;
                            line-height: 1.5;
                        }
                    }
                }
            }
        }
    }

    .chat-main {
        background: linear-gradient(135deg, rgba(255, 255, 255, 0.95) 0%, rgba(255, 252, 250, 0.98) 100%);
        border-radius: 20px;
        box-shadow: 0 12px 40px rgba(251, 146, 60, 0.08), 0 4px 16px rgba(0, 0, 0, 0.04);
        border: 1px solid rgba(251, 146, 60, 0.1);
        backdrop-filter: blur(10px);
        display: flex;
        flex-direction: column;
        overflow: hidden;
        flex: 1;

        .chat-header {
            background: linear-gradient(135deg, #fb923c 0%, #f59e0b 100%);
            color: white;
            padding: 20px 24px;
            display: flex;
            align-items: center;
            justify-content: space-between;
            position: relative;
            flex-shrink: 0;

            .header-left {
                display: flex;
                align-items: center;

                .chat-avatar {
                    width: 48px;
                    height: 48px;
                    background: rgba(255, 255, 255, 0.25);
                    border-radius: 50%;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    margin-right: 16px;
                    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
                    position: relative;
                    z-index: 1;

                    .heart-icon {
                        width: 30px;
                        height: 30px;
                    }
                }

                .chat-info {
                    h2 {
                        font-size: 20px;
                        font-weight: 700;
                        margin-bottom: 4px;
                    }

                    p {
                        font-size: 14px;
                    }
                }
            }
        }

        .chat-messages {
            flex: 1;
            overflow-y: auto;
            padding: 24px;
            display: flex;
            flex-direction: column;
            gap: 16px;
            background: linear-gradient(135deg, rgba(255, 255, 255, 0.02) 0%, rgba(255, 252, 248, 0.05) 100%);
            min-height: 0;
            max-height: calc(100vh - 200px);
            scrollbar-width: thin;
            scrollbar-color: rgba(251, 146, 60, 0.3) transparent;

            .message-item {
                display: flex;
                align-items: flex-start;
                gap: 12px;

                .message-avatar {
                    width: 32px;
                    height: 32px;
                    border-radius: 50%;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    font-size: 14px;
                    color: white;
                    flex-shrink: 0;
                }

                &.ai-message {
                    .message-avatar {
                        background: linear-gradient(135deg, #fb923c, #f59e0b);
                        box-shadow: 0 4px 12px rgba(251, 146, 60, 0.3);

                        .robot-icon {
                            width: 18px;
                            height: 18px;
                        }
                    }
                }

                &.user-message {
                    .message-avatar {
                        background: linear-gradient(135deg, #6b7280, #4b5563);
                        box-shadow: 0 4px 12px rgba(107, 114, 128, 0.3);
                    }
                }

                .message-content {
                    max-width: 70%;

                    .message-bubble {
                        background: linear-gradient(135deg, rgba(255, 255, 255, 0.9) 0%, rgba(255, 252, 248, 0.95) 100%);
                        border-radius: 16px;
                        padding: 12px 16px;
                        position: relative;
                        animation: fadeInUp 0.4s ease-out;
                        border: 1px solid rgba(251, 146, 60, 0.1);
                        box-shadow: 0 4px 16px rgba(251, 146, 60, 0.05);

                        .typing-indicator {
                            display: flex;
                            gap: 4px;
                            padding: 8px 0;

                            .typing-dot {
                                width: 8px;
                                height: 8px;
                                background: #ccc;
                                border-radius: 50%;
                                animation: typing 1.5s ease-in-out infinite;

                                &:nth-child(2) {
                                    animation-delay: 0.2s;
                                }

                                &:nth-child(3) {
                                    animation-delay: 0.4s;
                                }
                            }
                        }

                        /* 错误消息样式 */
                        .error-message {
                            background: linear-gradient(135deg, #FEF2F2 0%, #FECACA 100%);
                            border: 1px solid #F87171;
                            border-radius: 12px;
                            padding: 12px 16px;
                            color: #991B1B;
                            font-weight: 500;
                            display: flex;
                            align-items: center;
                            gap: 8px;
                        }
                    }

                    .message-time {
                        font-size: 12px;
                        color: #999;
                        margin-top: 4px;
                    }
                }
            }
        }

        .chat-input {
            border-top: 1px solid rgba(251, 146, 60, 0.1);
            padding: 20px 24px;
            display: flex;
            gap: 12px;
            align-items: flex-end;
            background: linear-gradient(135deg, rgba(255, 255, 255, 0.5) 0%, rgba(255, 252, 248, 0.7) 100%);
            backdrop-filter: blur(10px);
            flex-shrink: 0;

            .input-container {
                flex: 1;
            }

            .input-footer {
                display: flex;
                justify-content: space-between;
                align-items: center;
                font-size: 12px;
                color: #78716c;
                font-weight: 500;
            }

            .send-btn {
                height: 60px;
                width: 60px;
                border-radius: 16px;
                background: linear-gradient(135deg, #fb923c 0%, #f59e0b 100%) !important;
                border: none !important;
                box-shadow: 0 6px 20px rgba(251, 146, 60, 0.25);
                transition: all 0.3s ease;
            }

        }

    }
}
</style>