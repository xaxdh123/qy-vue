<template>
  <div>
    <div class="flex items-end mb-6">
      <div class="orders-title">评论信息</div>
    </div>
    <div>
      <qy-table :data="tableData" border>
       
        <cols />
      </qy-table>
    </div>
  </div>
</template>
<script setup lang="jsx">
import dayjs from 'dayjs'
import { ElMessage } from 'element-plus'
import {
  useCol,

} from '@qiyin/hooks'
const props = defineProps({
  comments: {
    type: Array,
    default: () => []
  }
})
const timeFormat = (row, col, val) => {
  if (!val) return ''
  return dayjs(val).format('YYYY-MM-DD HH:mm:ss')
}
const { cols } = useCol(
  [
   

    {
      label: "附件Id",
      prop: "flowCommentId",
      width: 100,
    },

    {
      label: "附件",
      prop: 'flowCommentImg',
      copy: true,
      width: 160,
      render(h, { row }) {
        return <div  class="text-blue-500 cursor-pointer underline" onClick={()=>{downloadFile(row)}}>{row.flowCommentImg}</div>;
      },
    },,
    {
      label: "上传人",
      prop: "flowCommentCreator",
      width: 160,
    },
    {
      label: "评论内容",
      prop: "flowCommentContent",
      render(h, { row }) {
        return <div  v-html={row.flowCommentContent}></div>;
      },
    },

    {
      label: "提醒人",
      prop: "flowCommentAtName",
      width: 160,
    
    },
    {
      label: "上传时间",
      prop: "commentTime",
      width: 200,
      formatter: timeFormat,
    },
  ],
  {
   
    showOverflowTooltip: true,
 
  }
);
const downloadFile = async (row) => {
  if (!row.flowCommentImg) {
    return ElMessage.error('文件路径为空')
  }

  try {
    const response = await fetch(row.flowCommentImg)
    const blob = await response.blob()
    const url = window.URL.createObjectURL(blob)
    
    const link = document.createElement('a')
    link.href = url
    link.download = '附件'
    link.style.display = 'none'
    document.body.appendChild(link)
    link.click()
    
    // 清理资源
    window.URL.revokeObjectURL(url)
    document.body.removeChild(link)
  } catch (error) {
    console.error('文件下载失败:', error)
    ElMessage.error('文件下载失败')
  }
}
const tableData = ref(props.comments)
</script>
