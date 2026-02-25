<template>
  <el-form
    ref="DSRef"
    :model="user"
    :rules="rules"
    label-width="95px"
  >
    <el-form-item
      label="用户名"
      prop="diansanUsername"
    >
      <el-input
        v-model="user.diansanUsername"
        autocomplete="new-password"
        placeholder="请输入用户名（默认系统昵称：）"
      />
    </el-form-item>
    <el-form-item
      label="密码"
      prop="diansanPassword"
    >
      <el-input
        v-model="user.diansanPassword"
        autocomplete="new-password"
        placeholder="请输入密码"
        type="password"
        show-password
      />
    </el-form-item>
    <el-form-item
      label="mac地址"
      prop="diansanMacAddr"
    >
      <el-input
        v-model="user.diansanMacAddr"
        autocomplete="off"
        placeholder="请输入mac地址"
      />
    </el-form-item>
    <el-form-item>
      <el-button
        type="primary"
        @click="submit"
      >
        保存
      </el-button>
      <el-button
        type="danger"
        @click="close"
      >
        关闭
      </el-button>
    </el-form-item>
  </el-form>
</template>

<script setup>
import { userDS } from '@/api/system/user'
const props = defineProps({
  user: {
    type: Object
  }
})
const { proxy } = getCurrentInstance()
const rules = ref({
  diansanUsername: [{ required: false, message: '用户名不能为空', trigger: 'blur' }],
  diansanPassword: [{ required: true, message: '密码不能为空', trigger: 'blur' }, ],
  diansanMacAddr: [{ required: true, message: '地址不能为空', trigger: 'blur' }, { required: true, trigger: 'blur' }]
})

/** 提交按钮 */
function submit () {
  proxy.$refs.DSRef.validate(valid => {
    if (valid) {
      userDS(props.user).then(response => {
        proxy.$modal.msgSuccess('保存成功')
      })
    }
  })
}
/** 关闭按钮 */
function close () {
  proxy.$tab.closePage()
}
</script>
