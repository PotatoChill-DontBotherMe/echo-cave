import axios from 'axios'
import { ElMessage } from 'element-plus'
import router from '@/router/index'

const service = axios.create({
    baseURL: '/api',
    timeout: 5000,
})

service.interceptors.request.use(
    config => {
        const token = localStorage.getItem('token')
        if (token) {
            config.headers.token = token
        }
        // console.log(config.headers)
        return config
    },
    error => {
        return Promise.reject(error)
    }
)

service.interceptors.response.use(
    response => {
        const res = response.data
        if (res.code === '200') {
            // ElMessage.success(res.msg) 通用接口，每次请求都有有弹窗提示，并不好，login接口单独处理
            if (response.config.url?.includes('/login')) {  // 登录页面，保存 token 和 userInfo
                localStorage.setItem('token', res.data.token)
                localStorage.setItem('userInfo', JSON.stringify(res.data.userInfo))
            }
            return res
        }
        else if (res.code === '-1') { // 登录过期
            ElMessage.error(res.msg)
            // 清除缓存中的 token 和 userInfo
            localStorage.removeItem('token')
            localStorage.removeItem('userInfo')
            // 非登录接口跳转登录页,登录页面无需跳转
            if (!response.config.url?.includes('/login')) {
                router.push('/auth/login')
            }
            return Promise.reject(res)
        }
        else if (res.code === 'BUSINESS_ERROR') { // 其他业务错误,如密码错误
            // 非登录接口才提示业务错误,登录页面无需提示
            if (!response.config.url?.includes('/login')) {
                ElMessage.error(res.msg)
            }
            return Promise.reject(res)
        }

    },
    error => {
        return Promise.reject(error)
    }
)
export default service