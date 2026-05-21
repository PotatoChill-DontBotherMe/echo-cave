<template>
    <div class="emotionDiary-container">
        <div class="header-section">
            <div class="header-content">
                <el-image :src="heartIcon" style="width: 60px; height: 60px;"></el-image>
                <h1>情绪日记</h1>
            </div>
        </div>
        <div class="content">
            <!-- 今日情绪评分 -->
            <div class="diary-card">
                <div class="title">今日情绪评分</div>
                <div class="section">
                    <p>您今天的整体情绪状态如何? (1-10分) </p>
                    <el-rate v-model="emotionData.moodScore" :max="10" :texts="emotionStatus" show-text></el-rate>
                </div>
            </div>
            <!-- 主要情绪 -->
            <div class="diary-card">
                <div class="title">主要情绪</div>
                <div class="emotion-grid">
                    <div class="emotion-card" v-for="item in emotionOptions" :key="item.name"
                        @click="handleSelect(item.name)"
                        :class="{ 'selected': item.name === emotionData.dominantEmotion }">
                        <el-image :src="item.src" style="width: 50px; height: 50px;"></el-image>
                        <p class="emotion-name">{{ item.name }}</p>
                    </div>
                </div>
            </div>
            <!-- 详细记录表单 -->
            <div class="diary-card">
                <div class="title">详细记录</div>
                <div class="detail-form">
                    <div class="form-group">
                        <div class="form-label">情绪触发因素</div>
                        <el-input v-model="emotionData.emotionTriggers" type="textarea" placeholder="今天什么事情影响了您的情绪?"
                            :rows="3" maxlength="200" show-word-limit></el-input>
                    </div>
                    <div class="form-group">
                        <div class="form-label">今日感想</div>
                        <el-input v-model="emotionData.diaryContent" type="textarea" placeholder="写下您今天的想法, 感想, 情绪等..."
                            :rows="5" maxlength="1000" show-word-limit></el-input>
                    </div>
                    <div class="life-indicators">
                        <div class="indicator-group">
                            <div class="form-label">睡眠质量</div>
                            <el-select v-model="emotionData.sleepQuality" placeholder="请选择睡眠质量">
                                <el-option label="很差" :value="1"></el-option>
                                <el-option label="较差" :value="2"></el-option>
                                <el-option label="一般" :value="3"></el-option>
                                <el-option label="良好" :value="4"></el-option>
                                <el-option label="优秀" :value="5"></el-option>
                            </el-select>
                        </div>
                        <div class="indicator-group">
                            <div class="form-label">压力水平</div>
                            <el-select v-model="emotionData.stressLevel" placeholder="请选择压力水平">
                                <el-option label="很低" :value="1"></el-option>
                                <el-option label="较低" :value="2"></el-option>
                                <el-option label="中等" :value="3"></el-option>
                                <el-option label="较高" :value="4"></el-option>
                                <el-option label="很高" :value="5"></el-option>
                            </el-select>
                        </div>
                    </div>
                    <!-- 重置和提交 -->
                    <div class="action-buttons">
                        <el-button @click="handleReset">重置</el-button>
                        <el-button type="primary" @click="handleSubmit">提交</el-button>
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>

<script lang="ts" setup>
defineOptions({
    name: "Emotion"
})
import heartIcon from '@/assets/images/like.png'
import happyIcon from '@/assets/images/开心.png'
import calmIcon from '@/assets/images/平静.png'
import anxietyIcon from '@/assets/images/焦虑.png'
import sadIcon from '@/assets/images/悲伤.png'
import excitedIcon from '@/assets/images/兴奋.png'
import tiredIcon from '@/assets/images/疲惫.png'
import surprisedIcon from '@/assets/images/惊讶.png'
import confusedIcon from '@/assets/images/困惑.png'
import { ref } from 'vue'
import { postEmotionDiary } from '@/api/client'
import dayjs from 'dayjs'
import { ElMessage } from 'element-plus'

const emotionData = ref({
    diaryContent: '',
    diaryDate: dayjs().format('YYYY-MM-DD'),
    dominantEmotion: '',
    emotionTriggers: '',
    moodScore: null,
    sleepQuality: null,
    stressLevel: null,
})

const emotionStatus = ['绝望崩溃', '消沉抑郁', '焦虑烦躁', '低落不悦', '平静淡然', '轻松惬意', '愉悦舒心', '欢欣满足', '兴奋欣喜', '极致幸福']

// 主要情绪选项
const emotionOptions = [
    { name: '开心', src: happyIcon },
    { name: '平静', src: calmIcon },
    { name: '焦虑', src: anxietyIcon },
    { name: '悲伤', src: sadIcon },
    { name: '兴奋', src: excitedIcon },
    { name: '疲惫', src: tiredIcon },
    { name: '惊讶', src: surprisedIcon },
    { name: '困惑', src: confusedIcon },
]

// 选择主要情绪
const handleSelect = (name: string) => {
    emotionData.value.dominantEmotion = name
}

// 重置\提交
const handleReset = () => {
    emotionData.value = {
        diaryContent: '',
        diaryDate: dayjs().format('YYYY-MM-DD'),
        dominantEmotion: '',
        emotionTriggers: '',
        moodScore: null,
        sleepQuality: null,
        stressLevel: null,
    }
}

// 提交
const handleSubmit = async () => {
    // console.log(emotionData.value)
    if (!emotionData.value.moodScore) {
        ElMessage.error('请选择情绪状态')
        return
    }
    try {
        await postEmotionDiary(emotionData.value)
        ElMessage.success('提交成功')
        handleReset()
    } catch (error) {
        ElMessage.error('提交失败')
    }
}



</script>

<style lang="scss" scoped>
.emotionDiary-container {
    background: linear-gradient(135deg, #fafbfc 0%, #f7f9fc 50%, #f2f6fa 100%);

    .header-section {
        background: linear-gradient(135deg, #7ED321 0%, #F5A623 100%);
        color: white;
        padding: 48px;

        .header-content {
            display: flex;
            align-items: center;
            gap: 12px;
        }
    }

    .content {
        margin: 0 auto;
        width: 980px;
        padding: 20px;

        .diary-card {
            margin-bottom: 20px;
            background: white;
            border-radius: 10px;
            padding: 20px;
            box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);

            .title {
                margin-bottom: 20px;
                font-size: 25px;
                font-weight: 600;
                color: #374151;
            }

            .section {
                margin-bottom: 20px;

                p {
                    font-size: 15px;
                    color: #6B7280;
                    margin-bottom: 15px;
                }
            }

            .emotion-grid {
                display: flex;
                flex-wrap: wrap;
                gap: 10px;

                .emotion-card {
                    padding: 15px;
                    border: 2px solid #E5E7EB;
                    border-radius: 15px;
                    text-align: center;
                    cursor: pointer;
                    background: #F9FAFB;

                    .emotion-name {
                        margin-top: 10px;
                        padding: 0 75px;
                        color: #374151;
                    }

                    &.selected {
                        border-color: #7ED321;
                        background: #F0FDF4;
                        transform: translateY(-3px);
                    }
                }
            }

            .detail-form {
                .form-label {
                    margin: 10px 0;
                    color: #374151;
                    font-size: 15px;
                }

                .life-indicators {
                    display: flex;
                    gap: 20px;

                    .indicator-group {
                        flex: 1;
                    }
                }

                .action-buttons {
                    margin-top: 40px
                }
            }
        }
    }
}
</style>