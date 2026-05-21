import { createRouter, createWebHistory } from 'vue-router';
import AdminLayout from '@/components/AdminLayout.vue';
import AuthLayout from '@/components/AuthLayout.vue';
import ClientLayout from '@/components/ClientLayout.vue';

const AdminLayoutRoutes = [
    {
        path: '/admin',
        redirect: '/admin/dashboard',
        name: 'admin',
        component: AdminLayout,
        children: [
            {
                path: 'dashboard',
                component: () => import('@/views/admin/Dashboard.vue'),
                meta: {
                    title: '数据分析',
                    icon: 'PieChart'
                }
            },
            {
                path: 'knowledge',
                component: () => import('@/views/admin/Knowledge.vue'),
                meta: {
                    title: '知识文章',
                    icon: 'MessageBox'
                }
            },
            {
                path: 'consult',
                component: () => import('@/views/admin/Consult.vue'),
                meta: {
                    title: '咨询记录',
                    icon: 'Message'
                }
            },
            {
                path: 'emotion',
                component: () => import('@/views/admin/Emotion.vue'),
                meta: {
                    title: '情感日志',
                    icon: 'User'
                }
            }
        ]
    }
]

const AuthLayoutRoutes = [
    {
        path: '/auth',
        redirect: '/auth/login',
        name: 'auth',
        component: AuthLayout,
        children: [
            {
                path: 'login',
                component: () => import('@/views/admin/Login.vue'),
                meta: {
                    title: '登录'
                }
            },
            {
                path: 'register',
                component: () => import('@/views/admin/Register.vue'),
                meta: {
                    title: '注册'
                }
            }
        ]
    }
]

const ClientLayoutRoutes = [
    {
        path: '/',
        component: ClientLayout,
        children: [
            {
                path: '',
                component: () => import('@/views/client/Home.vue')
            },
            {
                path: 'consult',
                component: () => import('@/views/client/Consult.vue')
            },
            {
                path: 'emotion',
                component: () => import('@/views/client/Emotion.vue')
            },
            {
                path: 'knowledge',
                component: () => import('@/views/client/Knowledge.vue')
            },
            {
                path: 'knowledge/article/:id',
                component: () => import('@/views/client/KnowledgeDetail.vue'),
                props: true
            }
        ]
    }
]


const router = createRouter({
    history: createWebHistory(),
    routes: [...AdminLayoutRoutes, ...AuthLayoutRoutes, ...ClientLayoutRoutes]
})

// 路由守卫
router.beforeEach((to) => {
    const token = localStorage.getItem('token')
    const isAuthPage = to.path.startsWith('/auth')
    const isAdminPage = to.path.startsWith('/admin')

    // 未登录
    if (!token) return isAuthPage || to.path === '/' ? true : '/auth/login'

    // 已登录
    const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}')
    if (userInfo.userType === 2) {  // 管理员
        return isAdminPage ? true : '/admin/dashboard'
    } else {                        // 普通用户
        return !isAdminPage && !isAuthPage ? true : '/'
    }
})

export default router;