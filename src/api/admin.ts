import service from '@/utils/admin'

//登录接口
interface LoginData {
    username: string
    password: string
}
export function login(data: LoginData) {
    return service.post('/user/login', data)
}

// 获取知识文章分类
// http://159.75.169.224:1235/api/knowledge/category/tree
export function categoryTree() {
    return service.get('/knowledge/category/tree')
}

// 获取知识文章列表
interface ArticlePageParams {
    title?: string;
    authorName?: string;
    categoryId?: string;
    status?: string;
    currentPage?: string | number;
    size?: string | number;
}
// http://159.75.169.224:1235/api/knowledge/article/page
export function articlePage(params: ArticlePageParams) {
    return service.get('/knowledge/article/page', { params })
}

// 上传文件
export function uploadFile(file: File, businessId: any) {
    const formData = new FormData()
    formData.append('file', file)
    formData.append('businessId', businessId)
    formData.append('businessType', 'ARTICLE')
    formData.append('businessField', 'cover')

    return service.post('file/upload', formData)
}

// interface KnowledgeArticleData {
//     "title": "string",
//     "content": "string",
//     "coverImage": "string",
//     "categoryId": 0,
//     "summary": "string",
//     "tags": "string",
//     "id": "string"
// }

// 新增知识文章
export function createKnowledgeArticle(data: any) {
    return service.post('/knowledge/article', data)
}

// 获取知识文章详情
// http://159.75.169.224:1235/api/knowledge/article/{id}
export function getArticleDetail(id: string) {
    return service.get(`/knowledge/article/${id}`)
}

// 编辑知识文章
// http://159.75.169.224:1235/api/knowledge/article/{id}
export function updateKnowledgeArticle(id: string, data: any) {
    return service.put(`/knowledge/article/${id}`, data)
}


// 上线、下线知识文章
// http://159.75.169.224:1235/api/knowledge/article/{id}/status
export function changeArticleStatus(id: string, data: any) {
    return service.put(`/knowledge/article/${id}/status`, data)
}

// 删除知识文章
// http://159.75.169.224:1235/api/knowledge/article/{id}
export function deleteKnowledgeArticle(id: string) {
    return service.delete(`/knowledge/article/${id}`)
}

// 查询咨询记录
// http://159.75.169.224:1235/api/psychological-chat/sessions
export function getConsultation(params: any) {
    return service.get('/psychological-chat/sessions', { params })
}

// 获取咨询会话消息列表
// http://159.75.169.224:1235/api/psychological-chat/sessions/{sessionId}/messages
export function getConsultationMessages(sessionId: string) {
    return service.get(`/psychological-chat/sessions/${sessionId}/messages`)
}

// 获取情绪日记列表
// http://159.75.169.224:1235/api/emotion-diary/admin/page
export function getEmotionDiaryPage(params: any) {
    if (params.moodScoreRange === '1-3') {
        params.minMoodScore = 1
        params.maxMoodScore = 3
    } else if (params.moodScoreRange === '4-6') {
        params.minMoodScore = 4
        params.maxMoodScore = 6
    } else if (params.moodScoreRange === '7-10') {
        params.minMoodScore = 7
        params.maxMoodScore = 10
    }
    return service.get('/emotion-diary/admin/page', { params })
}

// 删除情绪日志
// http://159.75.169.224:1235/api/emotion-diary/admin/{id}
export function deleteEmotionDiary(id: string) {
    return service.delete(`/emotion-diary/admin/${id}`)
}

// 获得仪表盘数据
// http://159.75.169.224:1235/api/data-analytics/overview
export function getDashboardOverview() {
    return service.get('/data-analytics/overview')
}

// 登出
// http://159.75.169.224:1235/api/user/logout
export function logout() {
    return service.post('/user/logout')
}