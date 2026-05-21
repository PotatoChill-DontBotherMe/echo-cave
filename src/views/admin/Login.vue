<template>
    <div class="container">
        <div class="title">
            <div class="back-home">
                <el-icon>
                    <Back />
                </el-icon>
                <span>返回首页</span>
            </div>
            <div class="title-text">
                <h2>登陆您的帐户</h2>
                <p>请输入您的帐户信息</p>
            </div>
        </div>
        <div class="form-container">
            <el-form ref="ruleFormRef" :model="ruleForm" :rules="rules" label-position="top">
                <el-form-item prop="username" label="用户名">
                    <el-input v-model="ruleForm.username" placeholder="请输入用户名"></el-input>
                </el-form-item>
                <el-form-item prop="password" label="密码">
                    <el-input v-model="ruleForm.password" placeholder="请输入密码" type="password" show-password></el-input>
                </el-form-item>
                <el-button class="btn" type="primary" @click="submitForm(ruleFormRef)">登陆账户</el-button>
            </el-form>
            <div class="footer">
                <p>还没有账户？<RouterLink to="/auth/register">去注册</RouterLink>
                </p>
            </div>
        </div>
    </div>
</template>

<script lang="ts" setup>
defineOptions({
    name: "Login"
})
import { ref, reactive } from 'vue'
import type { FormInstance, FormRules } from 'element-plus'
import { ElMessage } from 'element-plus'
import { login } from '@/api/admin'
import { useRouter } from 'vue-router'
const router = useRouter()

const ruleFormRef = ref<FormInstance>()

interface RuleForm {
    username: string
    password: string
}

const ruleForm = reactive<RuleForm>({
    username: '',
    password: ''
});
const rules = reactive<FormRules<RuleForm>>({
    username: [
        { required: true, message: '请输入用户名', trigger: 'blur' },
        { min: 3, max: 12, message: '用户名应为3到12个字符', trigger: 'blur' }
    ],
    password: [
        { required: true, message: '请输入密码', trigger: 'blur' },
        { min: 3, max: 12, message: '密码应为3到12个字符', trigger: 'blur' }
    ]
})

const submitForm = async (formEl: FormInstance | undefined) => {
    if (!formEl) return
    await formEl.validate((valid) => {
        if (valid) {
            login(ruleForm).then(res => {
                ElMessage.success('登录成功')
                if (res.data.userInfo.userType === 2) {
                    router.push('/admin/dashboard')
                } else {
                    router.push('/')
                }
            }).catch(err => {
                ElMessage.error(err.message)
            })
        } else {
            ElMessage.error('表单验证失败')
        }
    })
}

</script>

<style lang="scss" scoped>
.container {
    width: 384px;

    .title {
        .back-home {
            margin-bottom: 60px;
        }

        .title-text {
            text-align: center;

            h2 {
                font-size: 36px;
                margin-bottom: 10px;
            }

            p {
                font-size: 18px;
                color: #6b7280;
            }
        }

    }

    .form-container {
        margin-top: 30px;

        .btn {
            margin-top: 40px;
            width: 100%;
        }

        .footer {
            padding: 30px;
            text-align: center;
        }
    }
}
</style>