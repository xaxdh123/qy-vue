<template>
  <div class="mt-2">
    <div class="desc">
      <el-descriptions class="margin-top" border :column="isTablet ? 4 : 2">
        <el-descriptions-item label="单号" align="center"
          >{{ props.arrangeDetail.normalArrangeNo }}
        </el-descriptions-item>
        <el-descriptions-item label="大版" align="center"
          >{{ props.arrangeDetail.typesettingNo }}
        </el-descriptions-item>
        <el-descriptions-item label="排单名" align="center"
          >{{ props.arrangeDetail.normalArrangeName }}
        </el-descriptions-item>
        <el-descriptions-item label="开单日" align="center"
          >{{ YYYYMMDD(props.arrangeDetail.createTime) }}
        </el-descriptions-item>

        <el-descriptions-item label="品类" align="center"
          >{{ props.arrangeDetail.normalArrangeTypeName }}
        </el-descriptions-item>
        <el-descriptions-item label="开数" align="center"
          >{{ props.arrangeDetail.normalMachineTypeName }}
        </el-descriptions-item>
        <el-descriptions-item label="预入" align="center"
          >{{ props.arrangeDetail.normalArrangePlanInputCount }}
        </el-descriptions-item>
        <el-descriptions-item label="实入" align="center"
          >{{ props.arrangeDetail.normalArrangeRealInputCount }}
        </el-descriptions-item>
        <el-descriptions-item label="预出" align="center"
          >{{ props.arrangeDetail.normalArrangePlanOutputCount }}
        </el-descriptions-item>
        <el-descriptions-item label="实出" align="center"
          >{{ props.arrangeDetail.normalArrangeRealOutputCount }}
        </el-descriptions-item>

        <el-descriptions-item label="物料" align="center"
          >{{ fillStatus[props.arrangeDetail.fillStatus] }}
        </el-descriptions-item>
        <el-descriptions-item label="备注" align="center"
          >{{ props.arrangeDetail.normalArrangeRemark }}
        </el-descriptions-item>
      </el-descriptions>
    </div>
  </div>
</template>
<script setup lang="jsx">
import { YYYYMMDD } from '@qiyin/utils'
import { useBreakpoints } from '@vueuse/core'

const props = defineProps(['arrangeDetail'])
const fillStatus = {
  0: '无需填充',
  1: '已填充',
  2: '等待填充'
}

const breakpoints = useBreakpoints({
  tablet: 640,
  laptop: 1024,
  desktop: 1280
})
const isTablet = breakpoints.isGreater('tablet')
</script>
