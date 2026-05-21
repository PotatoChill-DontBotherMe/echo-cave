<template>
    <el-dialog v-model="innerVisible" :title="isEdit ? '编辑内容' : '新增内容'" width="800" @close="handleClose">
        <div v-loading="loading">
            <el-form :model="formData" :rules="rules" ref="ruleFormRef" label-width="120px">
                <el-form-item label="文章标题" prop="title">
                    <el-input v-model="formData.title" placeholder="请输入文章标题" maxlength="50" show-word-limit></el-input>
                </el-form-item>
                <el-form-item label="所属分类" prop="categoryId">
                    <el-select v-model="formData.categoryId" placeholder="请选择分类">
                        <el-option v-for="item in categories" :key="item.value" :label="item.label"
                            :value="item.value"></el-option>
                    </el-select>
                </el-form-item>
                <el-form-item label="文章摘要" prop="summary">
                    <el-input v-model="formData.summary" type="textarea" :rows="4" placeholder="请输入文章摘要（可选）"
                        maxlength="1000" show-word-limit></el-input>
                </el-form-item>
                <el-form-item label="标签" prop="tagArray">
                    <el-select v-model="formData.tagArray" placeholder="请输入或选择标签" multiple filterable allow-create
                        :reserve-keyword="false">
                        <el-option v-for="item in commonTags" :key="item" :label="item" :value="item"></el-option>
                    </el-select>
                </el-form-item>
                <el-form-item label="封面图片">
                    <div class="cover-upload">
                        <el-upload class="avatar-uploader" action="#" :before-upload="beforeUpload"
                            :http-request="handleUploadRequest" :show-file-list="false" accept="image/*">
                            <div v-if="!imgUrl" class="cover-placeholder">
                                <p>点击上传封面</p>
                            </div>
                            <el-image v-else :src="imgUrl" alt="封面图片" class="cover-image"></el-image>
                        </el-upload>
                        <el-button v-if="imgUrl" type="danger" @click="removeImg" style="margin-top: 10px;"
                            size="small">移除封面</el-button>
                    </div>
                </el-form-item>
                <el-form-item label="文章内容" prop="content">
                    <RichTextEditor v-model="formData.content" placeholder="请输入文章内容，支持富文本格式。可以使用加粗、斜体、列表、标题等格式来丰富文章内容"
                        :maxCharCount="5000" minHeight="400px" @created="handleEditorCreated"
                        @change="handleContentChange" />
                </el-form-item>
            </el-form>
        </div>
        <template #footer>
            <div class="dialog-footer">
                <el-button type="primary" @click="preview = !preview">{{ preview ? '关闭预览' : '预览' }}</el-button>
                <el-button type="primary" @click="handleClose">取消</el-button>
                <el-button type="primary" @click="handleSubmit(ruleFormRef)">提交</el-button>
            </div>
        </template>
        <div v-if="preview">
            <h3>预览：</h3>
            <div v-html="formData.content"></div>
        </div>
    </el-dialog>
</template>

<script lang="ts" setup>
defineOptions({
    name: "ArticleDialog"
})
import { computed, ref, reactive, nextTick, watch } from 'vue'
import { ElMessage } from 'element-plus'
import { uploadFile, createKnowledgeArticle, updateKnowledgeArticle } from '@/api/admin'
import { fileBaseURL } from '@/config'
import RichTextEditor from './RichTextEditor.vue'

const props = defineProps({
    visible: {
        type: Boolean,
        default: false
    },
    categories: {
        type: Array<{ label: string, value: number }>,
        default: () => []
    },
    detailData: {
        type: Object,
        default: null
    }
})

const emit = defineEmits(['update:visible', 'submit'])

const innerVisible = computed({
    get: () => { return props.visible },
    set: (newVal) => { emit('update:visible', newVal) }
})

const formData = reactive({
    title: '',
    categoryId: 1,
    content: '',
    coverImage: '',
    id: '',
    summary: '',
    tagArray: [],
    tags: ''
})

const rules = reactive({
    title: [{ required: true, message: '请输入文章标题', trigger: 'blur' }],
    categoryId: [{ required: true, message: '请选择分类', trigger: 'change' }],
    content: [{ required: true, message: '请输入文章内容', trigger: 'blur' }],
})

const commonTags = [
    '情绪管理', '焦虑', '抑郁', '压力', '睡眠',
    '冥想', '正念', '放松', '心理健康', '自我成长',
    '人际关系', '工作压力', '学习方法', '生活技巧'
]


// 上传封面
const imgUrl = ref('');

const beforeUpload = (file: File) => {
    if (file.type.indexOf('image') === -1) {
        ElMessage.error('请上传图片文件')
        return false
    }
    if (file.size > 2 * 1024 * 1024) {
        ElMessage.error('图片大小不能超过2MB')
        return false
    }
    return true
}

const businessId = ref()
const handleUploadRequest = async ({ file }: { file: File }) => {
    businessId.value = crypto.randomUUID()
    console.log('进入了文件上传，这里给的id?', businessId.value)
    const fileRes = await uploadFile(file, businessId.value)
    console.log(fileRes)
    imgUrl.value = fileBaseURL + fileRes.data.filePath
    console.log(imgUrl.value)
    formData.coverImage = fileRes.data.filePath
};

const removeImg = () => {
    imgUrl.value = ''
    formData.coverImage = ''
}

const handleClose = () => {
    console.log('CLOSE!')
    ruleFormRef.value.resetFields()
    businessId.value = ''
    removeImg()
    innerVisible.value = false
}

// 富文本
const editorInstance = ref(null)
const handleEditorCreated = async (editor: any) => {
    // console.log(editor, '编辑器创建成功')
    editorInstance.value = editor

    // 编辑，即本来就有数据，需要回显
    // 注释掉依然可以正常回显，可能是原始组件内部通过v-model绑定的好了
    // if (formData.content && editor) {
    //     await nextTick();
    //     (editorInstance.value as any).setHtml(formData.content)
    // }
}
const handleContentChange = (a: any) => {
    // console.log(a, '内容改变')
    // console.log(formData.content,123311111)
    // console.log((editorInstance.value as any).getHtml(),88888888)
}

// 预览按钮
const preview = ref(false)

// 提交
const ruleFormRef = ref() // 表单实例
const loading = ref(false)
const handleSubmit = async (formEl: any) => {
    if (!formEl) return
    // console.log(isEdit.value)
    await formEl.validate((valid: any, fields: any) => {
        if (valid) {
            loading.value = true
            const { tagArray, ...submitData } = formData

            submitData.tags = tagArray.join(',')
            console.log('提交的数据', submitData)

            if (isEdit.value) { // 编辑
                updateKnowledgeArticle(submitData.id, submitData).then(() => {
                    loading.value = false
                    innerVisible.value = false
                    ElMessage.success('编辑成功')
                    emit('submit')
                })
            } else { // 新增
                createKnowledgeArticle(submitData).then(() => {
                    // console.log('这是新增的内容，看看有没有id', res, '文章对应的id应该是后端生成并且返回的，别和文件的id弄混了')
                    loading.value = false
                    innerVisible.value = false
                    ElMessage.success('新增成功')
                    emit('submit')
                })
            }
        } else {
            ElMessage.error('请填写完整信息')
        }
    })
}

// 编辑 or 新增
const isEdit = computed(() => !!props.detailData?.id)

watch(() => props.detailData, async (newVal) => {
    await nextTick()
    if (newVal) {
        Object.assign(formData, newVal)
        // businessId.value = newVal.id // 使用现有id 这里应该是网课弄混了，一个id是文件上传接口需要的id，一个是该文章的id
        imgUrl.value = fileBaseURL + newVal.coverImage // 封面URL
    } else {
        // ruleFormRef.value.resetFields()
        console.log('NEWVAL = NULL')
    }

    // formData.title = props.detailData?.title || ''
    // formData.categoryId = props.detailData?.categoryId || 1
    // formData.content = props.detailData?.content || ''
    // formData.coverImage = ''
    // formData.id = props.detailData?.id || ''
    // formData.summary = props.detailData?.summary || ''
    // formData.tagArray = []
    // formData.tags = ''
})

</script>

<style lang="scss" scoped>
.cover-placeholder {
    width: 200px;
    height: 120px;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    color: #8b949e;
    background: #f6f8fa;
    border-radius: 6px;
}

.cover-image {
    width: 200px;
    height: 120px;
    display: block;
    border-radius: 6px;
}
</style>