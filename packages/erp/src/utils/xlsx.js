import * as XLSX from 'xlsx'

// 导出列表
export const exportPreviewIp = (data) => {
  const result = data.map((item) => ({
    文件名: item.fileName,
    订单号: item.thirdOrderNo,
    店铺: item.storeName,
    客户ID: item.thirdUserNick,
    实付金额: item.totalPay / 100
  }))
  const worksheet = XLSX.utils.json_to_sheet(result)

  // 表头的样式
  worksheet['A1'].s = {
    font: {
      bold: true
    },
    alignment: {
      horizontal: 'center',
      vertical: 'center'
    }
  }

  // 合并单元格     s: 起始位置,   e: 结束位置,   r: 行,   c: 列
  // data["!merges"] = [{ s: { r: 0, c: 0 }, e: { r: 0, c: 10 } }];
  //  设置列宽
  // data["!cols"] = [{ wch: 50 }, { wch: 20 }, { wch: 40 }];

  // 1.所有表头的宽度
  const headsWidth = Object.keys(result[0]).map((value) => {
    if (/.*[\u4e00-\u9fa5]+.*$/.test(value)) {
      return parseFloat((value?.toString().length ?? 0) * 2.1)
    } else {
      return parseFloat((value?.toString().length ?? 0) * 1.1)
    }
  })
  // console.log("所有表头的宽度：", headsWidth);

  // 2.所有表体值的宽度
  const rowsWidth = result.map((item) => {
    // 每行数据中值的宽度
    const maxValue = Object.values(item).map((value, index) => {
      let valueWidth
      if (/.*[\u4e00-\u9fa5]+.*$/.test(value)) {
        valueWidth = parseFloat((value?.toString().length ?? 0) * 2.1)
      } else {
        valueWidth = parseFloat((value?.toString().length ?? 0) * 1.1)
      }
      // console.log("每行数据中值的宽度：", valueWidth);

      // 对比出表头和表体值的最大数
      return Math.max(valueWidth, headsWidth[index])
    })
    return maxValue
  })

  // 3.对比每列最大值
  let aotuWidth = []
  rowsWidth.map((row, index) => {
    let maxWidth = []
    row.map((value, i) => {
      if (index === 0) {
        maxWidth.push({
          wch: value
        })
      } else {
        maxWidth.push({
          wch: Math.max(value, aotuWidth[i].wch)
        })
      }
    })
    aotuWidth = maxWidth
  })
  // 单独的文件名固定为30
  aotuWidth[0] = { wch: 30 }

  // 4.给excel设置自适应宽度
  worksheet['!cols'] = aotuWidth

  const workbook = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Sheet1')
  const binaryWorkbook = XLSX.write(workbook, {
    type: 'binary',
    bookType: 'xlsx'
  })
  const blob = new Blob([s2ab(binaryWorkbook)], {
    type: 'application/octet-stream'
  })
  const link = document.createElement('a')
  link.href = window.URL.createObjectURL(blob)
  link.download = '报价单.xlsx'
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}

const s2ab = (binaryString) => {
  const buffer = new ArrayBuffer(binaryString.length)
  const view = new Uint8Array(buffer)
  for (let i = 0; i < binaryString.length; i++) {
    view[i] = binaryString.charCodeAt(i) & 0xff
  }
  return buffer
}
