import service from '@/utils/admin'

// 注册接口
// http://159.75.169.224:1235/api/user/add
interface registerData {
    username: string,
    email: string,
    nickname?: string,
    phone?: string,
    password: string,
    confirmPassword: string,
    gender?: number,
    userType?: number
}

export const register = (data: registerData) => {
    return service.post('/user/add', data)
}


// 创建新的会话
// http://159.75.169.224:1235/api/psychological-chat/session/start
export const startNewSession = (data: any) => {
    return service.post('/psychological-chat/session/start', data)
}

// 获取历史会话记录列表
// http://159.75.169.224:1235/api/psychological-chat/sessions
export const getHistorySessionList = (params: any) => {
    return service.get('/psychological-chat/sessions', { params })
}

// 删除历史会话记录
// http://159.75.169.224:1235/api/psychological-chat/sessions/{sessionId}
export const deleteHistorySession = (sessionId: string) => {
    return service.delete(`/psychological-chat/sessions/${sessionId}`)
}

// 获取某次历史会话的消息列表
// http://159.75.169.224:1235/api/psychological-chat/sessions/{sessionId}/messages
export const getHistorySessionMessages = (id: string) => {
    return service.get(`psychological-chat/sessions/${id}/messages`)
}

// 获取会话情绪分析结果
// http://159.75.169.224:1235/api/psychological-chat/session/${sessionId}/emotion
export const getEmotionResult = (sessionId: string) => {
    return service.get(`/psychological-chat/session/${sessionId}/emotion`)
}

// 提交情绪日记
// http://159.75.169.224:1235/api/emotion-diary
export const postEmotionDiary = (data: any) => {
    return service.post('/emotion-diary', data)
}

// 获取心理健康知识文章列表 / 推荐阅读列表
// http://159.75.169.224:1235/api/knowledge/article/page
export const getKnowledge = (params: any) => {
    return service.get('/knowledge/article/page', { params })
}

// 获取知识文章详情
// http://159.75.169.224:1235/api/knowledge/article/{id}
export const getDetails = (id:String) =>{
    return service.get(`/knowledge/article/${id}`)
}