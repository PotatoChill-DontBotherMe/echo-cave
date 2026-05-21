<template>
    <div class="dashboard-container">
        <el-row :gutter="20">
            <el-col :span="6">
                <el-card>
                    <div class="card-content">
                        <div class="avatar users">
                            <el-image :src="usersIcon"></el-image>
                        </div>
                        <div class="info">
                            <p class="title">总用户数</p>
                            <p class="value">{{ systemOverview?.totalUsers }}</p>
                            <p class="subtitle-title">活跃用户：{{ systemOverview?.activeUsers }}</p>
                        </div>
                    </div>
                </el-card>
            </el-col>
            <el-col :span="6">
                <el-card>
                    <div class="card-content">
                        <div class="avatar like">
                            <el-image :src="likeIcon"></el-image>
                        </div>
                        <div class="info">
                            <p class="title">情绪日志</p>
                            <p class="value">{{ systemOverview?.totalDiaries }}</p>
                            <p class="subtitle-title">今日新增：{{ systemOverview?.todayNewDiaries }}</p>
                        </div>
                    </div>
                </el-card>
            </el-col>
            <el-col :span="6">
                <el-card>
                    <div class="card-content">
                        <div class="avatar comments">
                            <el-image :src="commentIcon"></el-image>
                        </div>
                        <div class="info">
                            <p class="title">咨询会话</p>
                            <p class="value">{{ systemOverview?.totalSessions }}</p>
                            <p class="subtitle-title">今日新增：{{ systemOverview?.todayNewSessions }}</p>
                        </div>
                    </div>
                </el-card>
            </el-col>
            <el-col :span="6">
                <el-card>
                    <div class="card-content">
                        <div class="avatar smile">
                            <el-image :src="smileIcon"></el-image>
                        </div>
                        <div class="info">
                            <p class="title">平均情绪</p>
                            <p class="value">{{ systemOverview?.avgMoodScore }}</p>
                            <p class="subtitle-title">情绪健康指数</p>
                        </div>
                    </div>
                </el-card>
            </el-col>
        </el-row>
        <el-row :gutter="20" style="margin-top:25px">
            <el-col :span="12">
                <el-card>
                    <template #header>
                        <div class="card-header" style="font-size:17px;font-weight:bold;">
                            情绪趋势分析
                        </div>
                    </template>
                    <div class="chart-content" ref="emotionChartRef"></div>
                </el-card>
            </el-col>
            <el-col :span="12">
                <el-card>
                    <template #header>
                        <div class="card-header" style="font-size:17px;font-weight:bold;">
                            咨询会话统计
                        </div>
                    </template>
                    <div class="chart-content">
                        <div class="consultation-stats">
                            <div class="stat-item">
                                <p class="stat-label">总会话数</p>
                                <p class="stat-value">{{ consultationStats?.totalSessions }}</p>
                            </div>
                            <div class="stat-item">
                                <p class="stat-label">平均时长</p>
                                <p class="stat-value">{{ consultationStats?.avgDurationMinutes }}分钟</p>
                            </div>
                            <div class="stat-item">
                                <p class="stat-label">活跃用户</p>
                                <p class="stat-value">{{ systemOverview?.activeUsers }}</p>
                            </div>
                        </div>
                        <div ref="consultChartRef" style="height:230px;"></div>
                    </div>
                </el-card>
            </el-col>
        </el-row>
        <el-row style="margin-top:25px">
            <el-col :span="24">
                <el-card>
                    <template #header>
                        <div class="card-header" style="font-size:17px;font-weight:bold;">
                            用户活跃度趋势
                        </div>
                        <div class="chart-content" ref="activeChartRef"></div>
                    </template>
                </el-card>
            </el-col>
        </el-row>
    </div>
</template>

<script setup>
defineOptions({
    name: "Dashboard"
})
import { getDashboardOverview } from '@/api/admin'
import usersIcon from '@/assets/images/users.png'
import likeIcon from '@/assets/images/like.png'
import commentIcon from '@/assets/images/comments.png'
import smileIcon from '@/assets/images/smile.png'
import { ref, onMounted } from 'vue'
import * as echarts from 'echarts'


const dashboardData = ref()
const systemOverview = ref()
const emotionTrend = ref()
const consultationStats = ref()
const userActivity = ref()

onMounted(async () => {
    const { data } = await getDashboardOverview()
    dashboardData.value = data
    systemOverview.value = data.systemOverview
    emotionTrend.value = data.emotionTrend
    consultationStats.value = data.consultationStats
    // console.log(data)
    userActivity.value = data.userActivity
    initChart()
})

const initChart = () => {
    initEmotionChart()
    initConsultChart()
    initActiveChart()
}

// 情绪趋势分析图表
const emotionChartRef = ref()   // 图表容器
let emotionChart = null // Echarts实例

const initEmotionChart = () => {
    // 如果不存在图表容器，直接返回
    if (!emotionChartRef.value) return
    // 如果存在图表实例，先销毁，以避免内存泄漏，实时更新图表
    if (emotionChart) {
        emotionChart.dispose()
    }
    emotionChart = echarts.init(emotionChartRef.value)
    // 图表配置
    const option = {
        title: {
            text: '情绪趋势分析',
            textStyle: {
                fontSize: 16,
                fontWeight: 600,
                color: '#2d3436'
            },
            left: 'center',
            top: 10
        },
        tooltip: { // 提示框
            trigger: 'axis', // 触发类型：坐标轴触发
            borderColor: '#fab1a0',
            borderWidth: 1,
            textStyle: {
                color: '#2d3436'
            }
        },
        legend: { // 图例组件
            data: ['平均情绪评分', '记录数量'],
            top: 40
        },
        grid: { // 设置显示容器位置
            left: '3%',
            right: '4%',
            bottom: '3%',
            top: 80
        },
        xAxis: {
            type: 'category',
            data: emotionTrend.value.map(item => item.date),
            axisLine: {
                lineStyle: {
                    color: 'rgba(244, 162, 97, 0.3)'
                }
            }
        },
        yAxis: [
            {
                type: 'value',
                name: '平均情绪评分',
                position: 'left',
                axisLabel: {
                    color: '#636e72'
                },
                axisLine: {
                    lineStyle: {
                        color: 'rgba(244, 162, 97, 0.3)'
                    }
                },
                splitLine: {
                    lineStyle: {
                        color: 'rgba(244, 162, 97, 0.1)'
                    }
                }
            },
            {
                type: 'value',
                name: '记录数量',
                position: 'right',
                axisLabel: {
                    color: '#636e72'
                },
                axisLine: {
                    lineStyle: {
                        color: 'rgba(244, 162, 97, 0.3)'
                    }
                },
                splitLine: {
                    show: false
                }
            }
        ],
        series: [
            {
                name: '平均情绪评分',
                type: 'line', // 折线图
                data: emotionTrend.value.map(item => item.avgMoodScore),
                smooth: true, // 平滑曲线
                lineStyle: {
                    width: 3,
                    color: '#ffeaa7'
                },
                itemStyle: {
                    color: '#ffeaa7'
                }
            },
            {
                name: '记录数量',
                type: 'line', // 折线图
                data: emotionTrend.value.map(item => item.recordCount),
                smooth: true,
                lineStyle: {
                    width: 3,
                    color: '#fab1a0'
                },
                itemStyle: {
                    color: '#fab1a0'
                }
            }
        ]
    }
    emotionChart.setOption(option)
}

// 咨询会话统计图表
const consultChartRef = ref() // 图表容器
let consultChart = null // Echarts实例
const initConsultChart = () => {
    if (!consultChartRef.value) return
    if (consultChart) {
        consultChart.dispose()
    }
    const dailyTrend = consultationStats.value.dailyTrend
    consultChart = echarts.init(consultChartRef.value)
    const option = {
        title: {
            text: '咨询活动统计',
            textStyle: {
                fontSize: 16,
                fontWeight: 600,
                color: '#2d3436'
            },
            left: 'center',
            top: 10
        },
        tooltip: {
            trigger: 'axis',
            backgroundColor: 'rgba(255, 255, 255, 0.95)',
            borderColor: '#fab1a0',
            borderWidth: 1,
            textStyle: {
                color: '#2d3436'
            }
        },
        legend: {
            data: ['会话数量', '参与用户数'],
            top: 40,
            textStyle: {
                color: '#636e72'
            }
        },
        grid: {
            left: '3%',
            right: '4%',
            bottom: '3%',
            top: 80,
            containLabel: true
        },
        xAxis: {
            type: 'category',
            data: dailyTrend.map(item => item.date),
            axisLine: {
                lineStyle: {
                    color: 'rgba(244, 162, 97, 0.3)'
                }
            },
            axisLabel: {
                color: '#636e72'
            }
        },
        yAxis: {
            type: 'value',
            axisLabel: {
                color: '#636e72'
            },
            axisLine: {
                lineStyle: {
                    color: 'rgba(244, 162, 97, 0.3)'
                }
            },
            splitLine: {
                lineStyle: {
                    color: 'rgba(244, 162, 97, 0.1)'
                }
            }
        },
        series: [
            {
                name: '会话数量',
                type: 'bar',
                data: dailyTrend.map(item => item.sessionCount),
                itemStyle: {
                    color: {
                        type: 'linear',
                        x: 0,
                        y: 0,
                        x2: 0,
                        y2: 1,
                        colorStops: [
                            { offset: 0, color: '#74b9ff' },
                            { offset: 1, color: '#0984e3' }
                        ]
                    }
                },
                barWidth: '40%'
            },
            {
                name: '参与用户数',
                type: 'bar',
                data: dailyTrend.map(item => item.userCount),
                itemStyle: {
                    color: {
                        type: 'linear',
                        x: 0,
                        y: 0,
                        x2: 0,
                        y2: 1,
                        colorStops: [
                            { offset: 0, color: '#fdcb6e' },
                            { offset: 1, color: '#f39c12' }
                        ]
                    }
                },
                barWidth: '40%'
            }
        ]
    }
    consultChart.setOption(option)
}

const activeChartRef = ref() // 图表容器
let activeChart = null // Echarts实例
const initActiveChart = () => {
    if (!activeChartRef.value) return
    if (activeChart) {
        activeChart.dispose()
    }
    activeChart = echarts.init(activeChartRef.value)
    const option = {
        title: {
            text: '用户活跃度趋势',
            textStyle: {
                fontSize: 16,
                fontWeight: 600,
                color: '#2d3436'
            },
            left: 'center',
            top: 10
        },
        tooltip: {
            trigger: 'axis',
            backgroundColor: 'rgba(255, 255, 255, 0.95)',
            borderColor: '#fab1a0',
            borderWidth: 1,
            textStyle: {
                color: '#2d3436'
            }
        },
        legend: {
            data: ['活跃用户', '新增用户', '日记用户', '咨询用户'],
            top: 40,
            textStyle: {
                color: '#636e72'
            }
        },
        grid: {
            left: '3%',
            right: '4%',
            bottom: '3%',
            top: 80,
            containLabel: true
        },
        xAxis: {
            type: 'category',
            data: userActivity.value.map(item => item.date),
            axisLine: {
                lineStyle: {
                    color: 'rgba(244, 162, 97, 0.3)'
                }
            },
            axisLabel: {
                color: '#636e72'
            }
        },
        yAxis: {
            type: 'value',
            axisLabel: {
                color: '#636e72'
            },
            axisLine: {
                lineStyle: {
                    color: 'rgba(244, 162, 97, 0.3)'
                }
            },
            splitLine: {
                lineStyle: {
                    color: 'rgba(244, 162, 97, 0.1)'
                }
            }
        },
        series: [
            {
                name: '活跃用户',
                type: 'line',
                data: userActivity.value.map(item => item.activeUsers),
                smooth: true,
                lineStyle: {
                    width: 3,
                    color: '#a29bfe'
                },
                itemStyle: {
                    color: '#a29bfe'
                },
                areaStyle: {
                    color: {
                        type: 'linear',
                        x: 0,
                        y: 0,
                        x2: 0,
                        y2: 1,
                        colorStops: [
                            { offset: 0, color: 'rgba(162, 155, 254, 0.4)' },
                            { offset: 1, color: 'rgba(162, 155, 254, 0.1)' }
                        ]
                    }
                }
            },
            {
                name: '新增用户',
                type: 'line',
                data: userActivity.value.map(item => item.newUsers),
                smooth: true,
                lineStyle: {
                    width: 3,
                    color: '#fdcb6e'
                },
                itemStyle: {
                    color: '#fdcb6e'
                }
            },
            {
                name: '日记用户',
                type: 'line',
                data: userActivity.value.map(item => item.diaryUsers),
                smooth: true,
                lineStyle: {
                    width: 3,
                    color: '#00b894'
                },
                itemStyle: {
                    color: '#00b894'
                }
            },
            {
                name: '咨询用户',
                type: 'line',
                data: userActivity.value.map(item => item.consultationUsers),
                smooth: true,
                lineStyle: {
                    width: 3,
                    color: '#fab1a0'
                },
                itemStyle: {
                    color: '#fab1a0'
                }
            }
        ]
    }
    activeChart.setOption(option)
}



</script>

<style lang="scss" scoped>
.dashboard-container {
    .card-content {
        display: flex;
        align-items: center;

        .avatar {
            margin-right: 15px;
            width: 60px;
            height: 60px;
            border-radius: 12px;
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 10px;
            // box-sizing: border-box;

            &.users {
                background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            }

            &.like {
                background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
            }

            &.comments {
                background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
            }

            &.smile {
                background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%);
            }
        }

        .info {
            .title {
                font-size: 14px;
                color: #7f8c8d;
                margin-bottom: 4px;
            }

            .value {
                font-size: 24px;
                font-weight: 700;
                color: #2c3e50;
                margin-bottom: 4px
            }

            .subtitle-title {
                font-size: 12px;
                color: #95a5a6;
            }
        }
    }

    .chart-content {
        padding: 20px;
        height: 300px;
        position: relative;

        canvas {
            width: 100% !important;
            height: 100% !important;
        }

        .consultation-stats {
            display: flex;
            justify-content: space-around;
            margin-bottom: 20px;

            .stat-item {
                text-align: center;

                .stat-label {
                    font-size: 12px;
                    color: #7f8c8d;
                    margin-bottom: 4px;
                }

                .stat-value {
                    font-size: 18px;
                    font-weight: 600;
                    color: #2c3e50;
                }
            }
        }
    }
}
</style>